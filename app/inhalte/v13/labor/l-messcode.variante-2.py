n = int(input("Anzahl: "))
liste = []
i = 0
while i < n:
    liste.append(float(input()))
    i = i + 1
gesamt = 0
for x in liste:
    gesamt = gesamt + x
m = gesamt / n
print("Mittlerer Durchmesser in mm:", f"{m:.2f}")
