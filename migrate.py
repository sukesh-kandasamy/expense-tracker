import os
import re

mapping = {
    # Composite components
    r'\bbtn btn-primary btn-sm\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
    r'\bbtn btn-ghost btn-sm\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100',
    r'\bbtn btn-secondary btn-sm\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 shadow-sm',
    r'\bbtn btn-danger btn-sm\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium px-3 py-1.5 text-xs transition-all active:scale-95 text-red-500 bg-transparent hover:bg-red-50',
    r'\bbtn btn-primary\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
    r'\bbtn btn-secondary\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 shadow-sm',
    r'\bbtn btn-ghost\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 bg-transparent text-slate-500 hover:bg-slate-100',
    r'\bbtn btn-danger\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 text-red-500 bg-transparent hover:bg-red-50',
    r'\bbtn\b': 'inline-flex items-center justify-center gap-2 rounded-md font-medium text-sm px-5 py-2.5 transition-all active:scale-95 shadow-sm bg-white border border-slate-200 text-slate-800', # fallback
    
    r'\bcard\b': 'bg-white rounded-xl border border-slate-200 p-6 shadow-[0_8px_13px_-3px_rgba(0,0,0,0.07)]',
    r'\bform-control\b': 'w-full px-4 py-3 bg-transparent border-[1.5px] border-slate-200 rounded-md text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-0 transition-all placeholder:text-slate-400',
    r'\bbadge\b': 'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-600',
    r'\bspinner\b': 'inline-block w-4 h-4 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin',
    r'\bskeleton\b': 'rounded-lg bg-[linear-gradient(90deg,#f3f4f6_25%,#e5e7eb_37%,#f3f4f6_63%)] bg-[length:400%_100%] animate-[shimmer_1.4s_ease_infinite]',
    r'\banimate-fade-in\b': 'animate-[fadeIn_0.3s_ease_forwards]',
    r'\banimate-checkmark\b': 'animate-[checkmark_0.4s_cubic-bezier(0.4,0,0.2,1)_forwards]',
    
    # Colors - Text
    r'\btext-text-body\b': 'text-slate-600',
    r'\btext-text-secondary\b': 'text-slate-500',
    r'\btext-text-muted\b': 'text-slate-400',
    r'\btext-text-inverse\b': 'text-white',
    r'\btext-text\b': 'text-slate-900',
    r'\btext-primary\b': 'text-[#3c50e0]',
    r'\bhover:text-primary\b': 'hover:text-[#3c50e0]',
    r'\btext-red\b': 'text-red-500',
    r'\bhover:text-red\b': 'hover:text-red-500',
    r'\btext-amber\b': 'text-amber-500',
    r'\btext-green\b': 'text-emerald-500',
    r'\btext-border-dark\b': 'text-slate-700',
    
    # Colors - Backgrounds
    r'\bbg-bg\b': 'bg-slate-50',
    r'\bbg-surface-dark-hover\b': 'bg-slate-800',
    r'\bhover:bg-surface-dark-hover\b': 'hover:bg-slate-800',
    r'\bbg-surface-dark\b': 'bg-[#1c2434]',
    r'\bbg-surface-hover\b': 'bg-slate-50',
    r'\bhover:bg-surface-hover\b': 'hover:bg-slate-50',
    r'\bbg-surface\b': 'bg-white',
    r'\bbg-primary-light\b': 'bg-blue-50',
    r'\bgroup-hover:bg-primary-light\b': 'group-hover:bg-blue-50',
    r'\bbg-primary\b': 'bg-[#3c50e0]',
    r'\bhover:bg-primary\b': 'hover:bg-[#3144c5]',
    r'\bbg-red-light\b': 'bg-red-50',
    r'\bhover:bg-red-light\b': 'hover:bg-red-50',
    r'\bbg-amber-light\b': 'bg-amber-50',
    r'\bbg-green-light\b': 'bg-emerald-50',
    r'\bbg-border-light\b': 'bg-slate-100',
    
    # Colors - Borders
    r'\bborder-border-light\b': 'border-slate-100',
    r'\bborder-border-dark\b': 'border-slate-700',
    r'\bborder-border\b': 'border-slate-200'
}

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    new_content = content
    # Order mapping explicitly: longer patterns first
    for pattern, replacement in sorted(mapping.items(), key=lambda x: len(x[0]), reverse=True):
        new_content = re.sub(pattern, replacement, new_content)
        
    if content != new_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated: {filepath}")

for root, _, files in os.walk(r"d:\codes\expense-tracker\frontend\src"):
    for file in files:
        if file.endswith(('.jsx', '.js')):
            process_file(os.path.join(root, file))
