a = int(input("Taster A (0 oder 1): "))
b = int(input("Taster B (0 oder 1): "))
c = int(input("Taster C (0 oder 1): "))
gedrueckt = a + b + c
print("Gedrückt:", gedrueckt)
if gedrueckt == 2:
    print("JA, genau zwei Taster.")
else:
    print("Nein, es sind nicht genau zwei.")
