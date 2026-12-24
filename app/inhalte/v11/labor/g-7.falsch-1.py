text = input()
schluessel = input()
geheim = ""
for bit in text:
    for s in schluessel:
        if bit == s:
            geheim = geheim + "0"
        else:
            geheim = geheim + "1"
print(geheim)
