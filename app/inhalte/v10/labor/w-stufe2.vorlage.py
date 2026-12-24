import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

# Zieh geheim: eine Zahl
# von 1 bis 100.
# geraten braucht den Startwert 0.
# Solange geraten nicht geheim ist:
#     lies einen Tipp ein
#     zeig den Hinweis
