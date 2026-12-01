start = int(input("Starttemperatur: "))
n = int(input("Schritte: "))
dt = float(input("Minuten je Schritt: "))
temp = start
schritte = 0
while schritte < n:
    temp = temp - 0.1 * dt * (temp - 20)
    schritte = schritte + 1
minuten = schritte * dt
print("Kaffee nach " + str(minuten) + " Minuten: " + str(round(temp, 1)) + " Grad")
