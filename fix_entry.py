# Remove old "What happens next?" duplicate content from index.html
with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Block to remove (with Unicode apostrophe U+2019 and curly quotes U+201C/U+201D)
to_remove = """      <div style="display:none;">What happens next?</div>
      <div>
        You\u2019ll be guided through a short verification flow.<br>
        Depending on your choices, the result may include an internal integrity assessment
        or a publicly verifiable result with a unique verify code, QR code and verification report.<br>
        Verification does not mean a video is \u201ctrue\u201d, it means it was checked within a clearly defined scope.
      </div>
"""

if to_remove in content:
    content = content.replace(to_remove, '')
    with open('index.html', 'w', encoding='utf-8', newline='') as f:
        f.write(content)
    print("Removed duplicate block (Unicode).")
else:
    # Try ASCII
    to_remove_ascii = to_remove.replace('\u2019', "'").replace('\u201c', '"').replace('\u201d', '"')
    if to_remove_ascii in content:
        content = content.replace(to_remove_ascii, '')
        with open('index.html', 'w', encoding='utf-8', newline='') as f:
            f.write(content)
        print("Removed duplicate block (ASCII).")
    else:
        print("Block not found. Checking...")
        if "display:none" in content and "What happens next" in content:
            idx = content.find('<div style="display:none;">What happens next?</div>')
            if idx >= 0:
                end = content.find('  </section>', idx)
                chunk = content[idx:end]
                # Find the last </div> before </section> that closes our block
                inner = content[idx:idx+600]
                print(repr(inner[:200]))
