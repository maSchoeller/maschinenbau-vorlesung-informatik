t = int(input("Starttemperatur in Grad: "))
for i in range(1, 11):
    t = t - 0.1 * (t - 20)
    print(f"Minute {i}: {t:.1f} Grad")
