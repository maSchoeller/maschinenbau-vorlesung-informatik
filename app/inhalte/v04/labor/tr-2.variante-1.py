n = int(input("Bis zu welcher Zahl? "))
ergebnis = 0
for i in range(1, n + 1):
    ergebnis += i
print(f"Die Summe von 1 bis {n} ist {ergebnis}")
