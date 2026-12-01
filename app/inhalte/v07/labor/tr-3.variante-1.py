def gesamt(x, y):
    return x + y

a = float(input())
b = float(input())
if round(gesamt(a, b), 2) == 0.3:
    print("Das passt: zusammen genau 30 Cent.")
else:
    print("Das passt leider nicht.")
