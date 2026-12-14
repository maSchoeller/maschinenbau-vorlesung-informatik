import random

def gewinn(los):
    # Fehler: < statt <=, die Grenzen fallen heraus
    if los < 5:
        return 50
    elif los < 25:
        return 2
    else:
        return 0

lose = int(input("Wie viele Lose? "))
summe = 0
for i in range(lose):
    summe = summe + gewinn(random.randint(1, 100))
print(f"Gewinn: {summe} Euro")
print(f"Bilanz: {summe - lose} Euro")
