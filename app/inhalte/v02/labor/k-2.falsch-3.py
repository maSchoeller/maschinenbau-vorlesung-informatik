gross = float(input())
klein = float(input())
anzahl = int(input())
fg = gross * gross
fk = anzahl * klein * klein
if fg >= fk:
    print(f"Die große Pizza ist {fg/fk:.2f}-mal so viel wie die {anzahl} kleinen")
print(f"Die {anzahl} kleinen sind {fk/fg:.2f}-mal so viel wie die große Pizza")
