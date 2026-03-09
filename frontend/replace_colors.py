import os

directory = r"d:\codes\expense-tracker\frontend\src"

replacements = {
    "[#007550]": "brand",
    "#007550": "#00ADB5",
    "[#1c2434]": "dark",
    "#1c2434": "#222831",
}

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith((".jsx", ".js")):
            filepath = os.path.join(root, file)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            
            new_content = content
            for old, new in replacements.items():
                new_content = new_content.replace(old, new)
                
            if new_content != content:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)
                print(f"Updated {file}")
