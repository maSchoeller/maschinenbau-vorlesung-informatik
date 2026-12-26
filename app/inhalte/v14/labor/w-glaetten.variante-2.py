n = int(input("Wie viele? "))
werte = []
for i in range(n):
    werte.append(float(input("> ")))
print(round(werte[0], 2))
i = 1
while i < n - 1:
    drei = werte[i - 1] + werte[i]
    drei = drei + werte[i + 1]
    print(round(drei / 3, 2))
    i = i + 1
if n > 1:
    print(round(werte[n - 1], 2))
