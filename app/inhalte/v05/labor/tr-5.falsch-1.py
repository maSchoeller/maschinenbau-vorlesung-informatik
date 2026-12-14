n = int(input("Wie viele Tage? "))
# Fehler: Start bei 0, bei lauter Minusgraden stimmt nichts
waermste = 0
tag = 0
for i in range(1, n + 1):
    t = int(input(f"Temperatur Tag {i}: "))
    if t > waermste:
        waermste = t
        tag = i
print(f"Wärmster Tag: {tag} mit {waermste} Grad")
