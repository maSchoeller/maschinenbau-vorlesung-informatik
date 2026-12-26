def masse(d, l):
    # je Teil auf Gramm gerundet
    return round(3.1416 * (d / 2) * (d / 2) * l * 0.00000785, 3)

n = int(input("Stück: "))
d = float(input("d: "))
l = float(input("l: "))
m = round(n * masse(d, l), 2)
print(n, "Teile wiegen", m, "kg")
print("Materialkosten:", round(m * 2.4, 2), "Euro")
