anzahl = int(input("Personen: "))
ok = 0
gesamt = 0
for i in range(anzahl):
    p = int(input("Punkte: "))
    if p >= 50:
        ok = ok + 1
        gesamt = gesamt + p
if ok == 0:
    print("Keiner hat bestanden")
else:
    print(f"{ok} bestanden, im Schnitt {gesamt / ok:.2f} Punkte")
