wuerfe = [4, 6, 2, 6, 1]
anzahl = [0, 0, 0, 0, 0, 0]
for w in wuerfe:
    anzahl[w - 1] = anzahl[w - 1] + 1
print("Augenzahlen 1 bis 6:")
for i in range(6):
    print(f"{i + 1}: {anzahl[i]} mal")
