def hit(damage, armour=0, critical=False):
    value = max(0, damage - armour)
    return 2 * value if critical else value

print(hit(14, critical=True, armour=7))
