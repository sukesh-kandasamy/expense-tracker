import * as LucideIcons from 'lucide-react';

export default function Icon({ name, size = 20, strokeWidth = 1.5, className = '', ...props }) {
    if (!name) return <LucideIcons.HelpCircle size={size} strokeWidth={strokeWidth} className={className} {...props} />;

    // Fallback to HelpCircle if the exact icon name doesn't exist in lucide-react
    const LucideIcon = LucideIcons[name] || LucideIcons.HelpCircle;
    return <LucideIcon size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}
