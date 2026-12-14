n = int(input("Unten: "))
gesamt = 0
for r in range(n, 0, -1):
    print(r)
    gesamt = gesamt + r
print("Gesamt:", gesamt)
