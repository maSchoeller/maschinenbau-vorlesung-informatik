wuerfe = int(input())
treffer = 0
for nr in range(wuerfe):
    wurf = int(input())
    if wurf == 6:
        treffer += 1
print("Gewürfelt wurden", treffer, "Sechsen.")
