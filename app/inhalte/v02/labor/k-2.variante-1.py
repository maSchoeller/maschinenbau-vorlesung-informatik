gross = float(input("Durchmesser der großen Pizza in cm: "))
klein = float(input("Durchmesser einer kleinen Pizza in cm: "))
anzahl = int(input("Anzahl der kleinen Pizzen: "))
import math
flacheG = (math.pi * gross * gross) / 4
flacheK = ((math.pi * klein * klein) / 4) * anzahl
if flacheK > flacheG:
    differenz = flacheK / flacheG
    print(f"Die kleine Pizza ist {differenz:.2f} so viel wie die Große.")
else:
    differenz = flacheG / flacheK
    print(f" Die große Pizza ist {differenz:.2f} so viel wie die {anzahl:.0f} kleinen.")
