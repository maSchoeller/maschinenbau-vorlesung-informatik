g = int(input())
treffer = 0
for c in range(1, g + 1):
    for b in range(1, c):
        for a in range(1, b):
            if a ** 2 + b ** 2 == c ** 2:
                print(f"{a}, {b}, {c}")
                treffer += 1
print(f"Anzahl der Tripel: {treffer}")
