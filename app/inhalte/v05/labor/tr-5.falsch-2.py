n = int(input("Wie viele Tage? "))
waermste = int(input("Temperatur Tag 1: "))
tag = 1
for i in range(2, n + 1):
    t = int(input(f"Temperatur Tag {i}: "))
    # Fehler: >= nimmt bei Gleichstand den letzten Tag
    if t >= waermste:
        waermste = t
        tag = i
print(f"Wärmster Tag: {tag} mit {waermste} Grad")
