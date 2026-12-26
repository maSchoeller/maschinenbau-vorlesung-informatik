import random
n = int(input("n "))
h = [0, 0, 0, 0, 0, 0]
for i in range(n):
    w = random.randint(1, 6)
    print(f"Wurf {i + 1}: {w}")
    h[w - 1] = h[w - 1] + 1
for i in range(len(h)):
    print(f"{i + 1}: {h[i]} mal")
