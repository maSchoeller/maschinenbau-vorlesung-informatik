n = int(input("Tage: "))
liste = []
for i in range(n):
    liste.append(int(input()))
unten = liste[0]
for x in liste:
    if x <= unten:
        unten = x
oben = liste[0]
for i in range(1, len(liste)):
    if oben < liste[i]:
        oben = liste[i]
print("Minimum:", unten, "Grad")
print("Maximum:", oben, "Grad")
