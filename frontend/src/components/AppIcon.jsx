import React from 'react';
import { FALLBACK_ICON, ICONS } from './icons';

// <Icon name="Heart" />. Only names in components/icons.js render; any other
// name shows a question-mark icon and warns in development.
function Icon({
    name,
    size = 24,
    color = "currentColor",
    className = "",
    strokeWidth = 2,
    ...props
}) {
    const IconComponent = ICONS[name];

    if (!IconComponent) {
        if (import.meta.env?.DEV) console.warn(`Icon "${name}" is not in components/icons.js`);
        return <FALLBACK_ICON size={size} color={color} strokeWidth={strokeWidth} className={className} {...props} />;
    }

    return <IconComponent
        size={size}
        color={color}
        strokeWidth={strokeWidth}
        className={className}
        {...props}
    />;
}
export default Icon;
