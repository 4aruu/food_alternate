"""The rate-limit key: one bucket per visitor behind Cloudflare and Render.

Production requests pass through Cloudflare, then Render's proxy, and each
appends to X-Forwarded-For, so the app sees
    [anything the client wrote..., client, cloudflare-edge]
The right-most entry changes from connection to connection; the client is
the TRUSTED_PROXY_HOPS-th entry from the right.
"""

import logging

import pytest

from routers import foods

CLIENT = "203.0.113.7"
OTHER_CLIENT = "198.51.100.23"


@pytest.fixture(autouse=True)
def fresh_warnings():
    foods._warned_once.clear()
    yield
    foods._warned_once.clear()


def chain(client=CLIENT, edge="104.16.0.1", spoof=None):
    entries = ([spoof] if spoof else []) + [client, edge]
    return ", ".join(entries)


# ── Choosing the hop ──────────────────────────────────────────
def test_picks_the_entry_cloudflare_appended():
    assert foods.client_ip_from_chain(chain(), "10.0.0.1", 2) == CLIENT


def test_the_changing_edge_address_does_not_change_the_key():
    keys = {foods.client_ip_from_chain(chain(edge=f"104.16.{i}.1"), "10.0.0.1", 2) for i in range(10)}
    assert keys == {CLIENT}


def test_entries_the_client_wrote_are_ignored():
    keys = {foods.client_ip_from_chain(chain(spoof=f"1.2.3.{i}"), "10.0.0.1", 2) for i in range(10)}
    assert keys == {CLIENT}
    assert foods.client_ip_from_chain("9.9.9.9, 8.8.8.8, " + chain(), "10.0.0.1", 2) == CLIENT


def test_one_proxy_uses_the_right_most_entry():
    assert foods.client_ip_from_chain(f"1.2.3.4, {CLIENT}", "172.18.0.3", 1) == CLIENT


def test_no_proxy_uses_the_direct_connection():
    assert foods.client_ip_from_chain(chain(spoof="1.2.3.4"), CLIENT, 0) == CLIENT


def test_ipv6_addresses_are_normalised():
    assert foods.client_ip_from_chain("2001:DB8::0001, 104.16.0.1", "10.0.0.1", 2) == "2001:db8::1"


# ── Chains that do not match the setting fail closed ──────────
@pytest.mark.parametrize("header", [None, "", CLIENT, " , "])
def test_a_short_chain_goes_to_the_shared_bucket_and_warns(header, caplog):
    with caplog.at_level(logging.WARNING, logger=foods.logger.name):
        assert foods.client_ip_from_chain(header, "10.0.0.1", 2) == foods.UNTRUSTED_CHAIN_KEY
        foods.client_ip_from_chain(header, "10.0.0.1", 2)
    warnings = [r for r in caplog.records if "TRUSTED_PROXY_HOPS" in r.getMessage()]
    assert len(warnings) == 1, "warn once, not on every request"


@pytest.mark.parametrize("entry", ["not-an-ip", "203.0.113.7:443", "999.1.1.1", "unknown"])
def test_a_malformed_client_entry_goes_to_the_shared_bucket(entry, caplog):
    with caplog.at_level(logging.WARNING, logger=foods.logger.name):
        assert foods.client_ip_from_chain(f"{entry}, 104.16.0.1", "10.0.0.1", 2) == foods.UNTRUSTED_CHAIN_KEY
    assert len(caplog.records) == 1
    assert entry not in caplog.text, "never log the address itself"


def test_no_proxy_and_no_connection_goes_to_the_shared_bucket():
    assert foods.client_ip_from_chain(None, None, 0) == foods.UNTRUSTED_CHAIN_KEY


# ── The setting is validated at startup ───────────────────────
def test_unset_means_cloudflare_plus_render():
    assert foods.parse_trusted_proxy_hops(None) == 2


@pytest.mark.parametrize("raw, hops", [("0", 0), ("1", 1), (" 2 ", 2), ("5", 5)])
def test_valid_settings(raw, hops):
    assert foods.parse_trusted_proxy_hops(raw) == hops


@pytest.mark.parametrize("raw", ["", "abc", "-1", "6", "9", "1.5", "²", "2 3"])
def test_invalid_settings_stop_startup(raw):
    with pytest.raises(RuntimeError, match="TRUSTED_PROXY_HOPS"):
        foods.parse_trusted_proxy_hops(raw)


# ── Cross-check against Cloudflare's own header ───────────────
def test_a_cloudflare_mismatch_warns_once_without_addresses(client, caplog, monkeypatch):
    monkeypatch.setattr(foods, "TRUSTED_PROXY_HOPS", 2)
    headers = {"X-Forwarded-For": chain(), "CF-Connecting-IP": OTHER_CLIENT}
    with caplog.at_level(logging.WARNING, logger=foods.logger.name):
        client.get("/foods/", headers=headers)
        client.get("/foods/", headers=headers)
    warnings = [r for r in caplog.records if "CF-Connecting-IP" in r.getMessage()]
    assert len(warnings) == 1
    assert CLIENT not in caplog.text and OTHER_CLIENT not in caplog.text


def test_a_matching_cloudflare_header_is_quiet(client, caplog, monkeypatch):
    monkeypatch.setattr(foods, "TRUSTED_PROXY_HOPS", 2)
    with caplog.at_level(logging.WARNING, logger=foods.logger.name):
        client.get("/foods/", headers={"X-Forwarded-For": chain(), "CF-Connecting-IP": CLIENT})
    assert not [r for r in caplog.records if "CF-Connecting-IP" in r.getMessage()]


# ── End to end: the limit now holds per visitor ───────────────
def test_one_visitor_through_changing_edges_hits_the_limit(client, monkeypatch):
    monkeypatch.setattr(foods, "TRUSTED_PROXY_HOPS", 2)
    statuses = [
        client.get("/foods/", headers={"X-Forwarded-For": chain(edge=f"104.16.{i}.1", spoof=f"1.2.3.{i}")}).status_code
        for i in range(31)
    ]
    assert statuses == [200] * 30 + [429]
    other = client.get("/foods/", headers={"X-Forwarded-For": chain(client=OTHER_CLIENT)})
    assert other.status_code == 200, "another visitor has their own bucket"


# ── Diagnostic: which entry is the visitor? (never the addresses) ──
@pytest.mark.parametrize("header, cloudflare, expected", [
    (chain(), CLIENT, "X-Forwarded-For has 2 entries; CF-Connecting-IP is entry 2 from the right"),
    (f"{CLIENT}, 104.16.0.1, 10.1.2.3", CLIENT, "X-Forwarded-For has 3 entries; CF-Connecting-IP is entry 3 from the right"),
    (chain(), OTHER_CLIENT, "X-Forwarded-For has 2 entries; CF-Connecting-IP matches no entry"),
    (chain(), None, "X-Forwarded-For has 2 entries; CF-Connecting-IP is absent"),
    (None, CLIENT, "X-Forwarded-For has 0 entries; CF-Connecting-IP matches no entry"),
])
def test_describe_proxy_chain(header, cloudflare, expected):
    headers = {k: v for k, v in {"x-forwarded-for": header, "cf-connecting-ip": cloudflare}.items() if v is not None}
    shape = foods.describe_proxy_chain(headers)
    assert shape.startswith(expected)
    assert CLIENT not in shape and OTHER_CLIENT not in shape and "104.16" not in shape


def test_describe_lists_header_names_only():
    headers = {"x-forwarded-for": chain(), "cf-connecting-ip": CLIENT, "true-client-ip": CLIENT, "x-real-ip": CLIENT, "accept": "*/*"}
    shape = foods.describe_proxy_chain(headers)
    assert shape.endswith("headers present: cf-connecting-ip, true-client-ip, x-forwarded-for, x-real-ip")
    assert CLIENT not in shape


def test_the_chain_shape_is_logged_once_per_process(client, caplog, monkeypatch):
    monkeypatch.setattr(foods, "TRUSTED_PROXY_HOPS", 2)
    headers = {"X-Forwarded-For": f"{CLIENT}, 104.16.0.1, 10.1.2.3", "CF-Connecting-IP": CLIENT}
    with caplog.at_level(logging.INFO, logger=foods.logger.name):
        client.get("/foods/", headers=headers)
        client.get("/foods/", headers=headers)
    shapes = [r.getMessage() for r in caplog.records if r.getMessage().startswith("Proxy chain:")]
    assert shapes == [
        "Proxy chain: X-Forwarded-For has 3 entries; CF-Connecting-IP is entry 3 from the right; "
        "headers present: cf-connecting-ip, x-forwarded-for"
    ]
    mismatch = [r.getMessage() for r in caplog.records if "differs from CF-Connecting-IP" in r.getMessage()]
    assert len(mismatch) == 1 and "entry 3 from the right" in mismatch[0]
    assert CLIENT not in caplog.text and "10.1.2.3" not in caplog.text


def test_no_shape_line_without_forwarding_headers(client, caplog):
    with caplog.at_level(logging.INFO, logger=foods.logger.name):
        client.get("/foods/")
    assert not [r for r in caplog.records if r.getMessage().startswith("Proxy chain:")]
