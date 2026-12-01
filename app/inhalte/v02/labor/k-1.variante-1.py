vorsprung = float(input("Vorsprung von Anna in Metern: "))
anna = float(input("Tempo von Anna in m/s: "))
ben = float(input("Tempo von Ben in m/s: "))
t_anna = (100 - vorsprung) / anna
t_ben = 100 / ben
print("Ergebnis des Wettlaufs:")
if t_anna <= t_ben:
    print(f"Sieger: Anna, {t_ben - t_anna:.2f} Sekunden früher im Ziel als Ben")
else:
    print(f"Sieger: Ben, {t_anna - t_ben:.2f} Sekunden früher im Ziel als Anna")
