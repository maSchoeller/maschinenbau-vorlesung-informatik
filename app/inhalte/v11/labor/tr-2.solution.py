bestzeit = 1000
for lauf in range(1, 4):
    zeit = int(input("Zeit in Sekunden: "))
    if zeit < bestzeit:
        bestzeit = zeit
print("Bestzeit:", bestzeit)
