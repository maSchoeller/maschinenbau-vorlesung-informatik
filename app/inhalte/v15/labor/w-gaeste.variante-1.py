namen = []
with open("gaeste.txt") as liste:
    for name in liste:
        namen.append(name)
kosten = len(namen) * 4
print("Es kommen", len(namen), "Leute, das kostet", kosten, "Euro.")
