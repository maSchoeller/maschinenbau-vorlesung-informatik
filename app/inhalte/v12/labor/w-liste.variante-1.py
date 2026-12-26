laengen = [120, 80, 250, 95]
nr = int(input("Welcher Stab? "))
ab = int(input("Wie viel absägen? "))
alt = laengen[nr]
neu = alt - ab
laengen[nr] = neu
anzahl = len(laengen)
print("Im Lager liegen", anzahl, "Stäbe.")
print("Der Stab war", alt, "mm lang.")
print("Jetzt:", laengen)
