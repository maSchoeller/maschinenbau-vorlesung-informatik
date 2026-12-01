gesucht = int(input("Welche Augensumme? "))
treffer = 0
for links in range(7):
    for rechts in range(links, 7):
        if links + rechts == gesucht:
            treffer += 1
print(treffer, "Dominosteine haben die Summe", gesucht)
