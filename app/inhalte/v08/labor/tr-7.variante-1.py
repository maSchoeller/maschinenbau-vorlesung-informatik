def zweistellig(wert):
    text = str(wert)
    if wert < 10:
        text = "0" + text
    return text

h = int(input("Stunde: "))
m = int(input("Minute: "))
d = int(input("Dauer: "))
m = m + d
h = h + int(m / 60)
m = m % 60
h = h % 24
print(f"Weckzeit {zweistellig(h)}:{zweistellig(m)}")
