b = int(input())
h = int(input())
a = int(input())
n = 0
for y in range(0, h + 1, a):
    for x in range(0, b + 1, a):
        print(f"Bohre Loch: x={x} y={y}")
        n += 1
print(f"Gesamt: {n} Löcher")
