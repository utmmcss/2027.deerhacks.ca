"""Draw the desktop wallpaper and its desktop/phone proof. Run with Python + Pillow."""

from pathlib import Path

from PIL import Image, ImageColor, ImageDraw


HERE = Path(__file__).resolve().parent
WALLPAPER = HERE.parents[1] / "public/home/desktop/wallpaper.webp"
SIZE = (480, 270)
SKY = ("#0254EA", "#1B6BF5", "#3C83FD", "#5C96FB", "#BDB6ED", "#FECDD0")
WHITE, ROSE, LILAC = "#FFFFFF", "#FDE8E9", "#CABFEE"
RIDGE, RIDGE_SHADE = "#6D71B9", "#42509A"
SUN, LEAF, GRASS, SHADE, DEEP = "#93B912", "#77A10E", "#628D0A", "#466F05", "#294E07"
GOLD, CREAM = "#FFE14A", "#FFF6B0"


def contour(start, *segments):
    """Sample a closed silhouette from straight edges and cubic Bezier arcs."""
    points = [start]
    for segment in segments:
        if len(segment) == 2:
            points.append(segment)
            continue
        x0, y0 = points[-1]
        x1, y1, x2, y2, x3, y3 = segment
        steps = max(4, round(abs(x3 - x0) + abs(y3 - y0)))
        for step in range(1, steps + 1):
            t = step / steps
            s = 1 - t
            points.append((
                s**3 * x0 + 3*s*s*t * x1 + 3*s*t*t * x2 + t**3 * x3,
                s**3 * y0 + 3*s*s*t * y1 + 3*s*t*t * y2 + t**3 * y3,
            ))
    return points


def ink(draw, points, colour, origin=(0, 0), scale=1):
    x, y = origin
    draw.polygon([(round(x + u * scale), round(y + v * scale)) for u, v in points],
                 fill=colour)


def draw_sky(scene):
    draw = ImageDraw.Draw(scene)
    for y, colour in zip((23, 47, 70, 92, 114), SKY[1:]):
        draw.rectangle((0, y + 4, SIZE[0] - 1, SIZE[1] - 1), fill=colour)
        for row in range(y, y + 4):
            draw.point([(x, row) for x in range(row % 2, SIZE[0], 2)], fill=colour)


# Each cloud has a silhouette plus two interior edges. The scallops of the
# interior edges describe banks of vapour in front of the taller, backlit lobes.
CUMULUS = (
    contour((0, 29), (0, 25, 5, 23, 9, 24), (7, 19, 11, 15, 16, 16),
            (16, 10, 23, 8, 28, 13), (25, 5, 32, 1, 37, 4),
            (39, 4, 40, 6, 41, 7), (41, 1, 46, -2, 52, -1),
            (61, -2, 67, 6, 64, 14), (68, 9, 73, 10, 76, 13),
            (79, 15, 80, 18, 79, 21), (83, 18, 88, 21, 87, 24),
            (92, 23, 96, 26, 95, 29), (92, 30), (84, 30), (81, 32),
            (55, 32), (52, 33), (19, 33), (16, 32), (4, 32)),
    contour((-3, 29), (4, 29, 7, 27, 9, 25), (11, 27, 17, 26, 19, 22),
            (21, 19, 22, 17, 21, 15), (24, 16, 25, 19, 25, 21),
            (28, 17, 33, 17, 36, 19), (34, 13, 41, 9, 47, 12),
            (50, 11, 51, 14, 54, 12), (59, 10, 60, 4, 58, 0),
            (68, -2), (70, 11), (66, 15, 67, 18, 69, 18),
            (72, 15, 77, 18, 77, 21), (81, 18, 89, 20, 90, 23),
            (99, 26), (99, 38), (-3, 38)),
    contour((-3, 32), (11, 32), (14, 29, 18, 28, 22, 29),
            (27, 27, 30, 26, 35, 28), (40, 29, 44, 26, 44, 23),
            (48, 25, 52, 25, 55, 22), (57, 20, 57, 18, 57, 17),
            (59, 17, 61, 20, 61, 21), (65, 18, 69, 20, 71, 23),
            (76, 26, 80, 24, 82, 22), (85, 26, 89, 27, 94, 26),
            (99, 29), (99, 38), (-3, 38)),
)

DRIFT = (
    contour((0, 16), (0, 13, 5, 11, 9, 13), (7, 7, 13, 4, 18, 8),
            (17, 2, 25, 0, 29, 5), (30, -1, 36, -2, 40, 0),
            (44, 2, 45, 6, 44, 9), (50, 5, 56, 9, 54, 14),
            (58, 11, 63, 14, 63, 16), (61, 18), (46, 18), (43, 19),
            (16, 19), (13, 18), (2, 18)),
    contour((-2, 17), (6, 17, 6, 14, 11, 14), (14, 14, 17, 12, 17, 10),
            (21, 10, 23, 11, 24, 12), (25, 9, 29, 8, 33, 10),
            (38, 10, 41, 6, 40, 2), (51, 4), (64, 13), (65, 22), (-2, 22)),
    contour((-2, 19), (15, 19), (20, 16, 24, 16, 28, 17),
            (31, 14, 34, 14, 38, 15), (43, 16, 47, 13, 47, 10),
            (54, 11), (57, 15), (63, 15), (65, 22), (-2, 22)),
)

# A lower bank with its tallest lobe on the left, for the portrait crop.
LOW_BANK = (
    contour((0, 17), (0, 14, 4, 12, 8, 13), (7, 8, 11, 5, 16, 7),
            (15, 2, 19, -1, 24, -1), (29, -2, 34, 2, 33, 7),
            (36, 4, 40, 4, 43, 7), (45, 8, 46, 10, 45, 12),
            (49, 10, 53, 11, 54, 14), (58, 13, 61, 15, 61, 17),
            (58, 18), (49, 18), (45, 20), (21, 20), (18, 19), (4, 19)),
    contour((-2, 17), (4, 17, 8, 15, 9, 13), (13, 15, 17, 12, 17, 9),
            (20, 8, 23, 9, 24, 10), (30, 10, 32, 4, 30, 1),
            (37, 1), (36, 6, 39, 7, 42, 7), (44, 7, 44, 11, 43, 13),
            (47, 11, 50, 13, 51, 14), (57, 12), (63, 16), (63, 23), (-2, 23)),
    contour((-2, 19), (12, 19), (15, 16, 20, 16, 23, 17),
            (28, 18, 31, 15, 31, 13), (34, 11, 38, 12, 40, 14),
            (44, 17, 48, 16, 49, 15), (52, 17, 57, 17, 60, 16),
            (64, 18), (64, 23), (-2, 23)),
)


def draw_cloud(scene, design, origin, scale):
    mask = Image.new("1", SIZE)
    ink(ImageDraw.Draw(mask), design[0], 1, origin, scale)
    bank = Image.new("RGB", SIZE, WHITE)
    draw = ImageDraw.Draw(bank)
    ink(draw, design[1], ROSE, origin, scale)
    ink(draw, design[2], LILAC, origin, scale)
    scene.paste(bank, mask=mask)


def draw_mountains(draw):
    draw.polygon([(359, 148), (370, 145), (377, 145), (385, 141), (389, 141),
                  (398, 145), (409, 142), (415, 143), (430, 139), (434, 139),
                  (445, 143), (459, 138), (464, 138), (474, 141), (479, 140),
                  (479, 160), (359, 160)], fill=RIDGE)
    draw.polygon([(375, 151), (396, 146), (404, 146), (413, 144), (424, 147),
                  (436, 142), (439, 142), (447, 145), (458, 142), (462, 139),
                  (469, 142), (479, 142), (479, 160), (375, 160)], fill=RIDGE_SHADE)


def draw_meadow(scene):
    far = Image.new("RGB", SIZE, GRASS)
    draw = ImageDraw.Draw(far)
    # Sun from the left. The light pools taper independently across the slope.
    ink(draw, contour((-2, 111), (190, 118), (252, 119, 267, 137, 334, 143),
                      (314, 144, 291, 140, 269, 139),
                      (311, 149, 374, 153, 409, 161),
                      (438, 167, 456, 170, 482, 170), (482, 183),
                      (408, 184, 350, 166, 276, 167),
                      (171, 165, 76, 182, -2, 181)), LEAF)
    ink(draw, contour((-2, 146), (57, 138, 133, 127, 190, 129),
                      (230, 129, 255, 136, 278, 141),
                      (308, 147, 334, 152, 361, 153),
                      (333, 156, 277, 147, 234, 148),
                      (157, 147, 76, 163, -2, 159)), SUN)
    ink(draw, contour((232, 112), (480, 112), (480, 165),
                      (444, 162, 412, 151, 375, 150),
                      (323, 146, 277, 131, 232, 125)), SHADE)
    ink(draw, contour((-2, 186), (60, 184, 111, 171, 182, 172),
                      (162, 173, 151, 174, 141, 176),
                      (223, 167, 291, 168, 354, 176),
                      (412, 184, 450, 183, 482, 182), (482, 244), (-2, 244)), SHADE)
    ink(draw, contour((-2, 204), (53, 198, 92, 190, 158, 191),
                      (232, 191, 256, 203, 354, 201),
                      (379, 208), (379, 220), (-2, 220)), DEEP)

    crest = contour((-1, 138), (67, 131, 133, 124, 191, 124),
                    (263, 124, 362, 145, 480, 154), (480, 270), (-1, 270))
    mask = Image.new("1", SIZE)
    ink(ImageDraw.Draw(mask), crest, 1)
    scene.paste(far, mask=mask)

    draw = ImageDraw.Draw(scene)
    ink(draw, contour((-1, 212), (122, 206, 316, 205, 480, 194),
                      (480, 270), (-1, 270)), LEAF)
    ink(draw, contour((-1, 236), (37, 237, 80, 234, 101, 231),
                      (91, 234, 78, 236, 66, 238),
                      (141, 237, 197, 223, 272, 224),
                      (250, 226, 237, 228, 223, 230),
                      (298, 224, 389, 223, 480, 202), (480, 270), (-1, 270)), GRASS)

    # Small paired blades and broken little flower heads, plotted by hand.
    for x, y in [(89, 155), (145, 147), (277, 160), (328, 174),
                 (23, 223), (62, 244), (97, 219), (102, 221), (136, 251),
                 (168, 225), (203, 215), (244, 238), (286, 213), (312, 254),
                 (352, 229), (393, 205), (400, 208), (436, 241), (467, 218)]:
        ground = scene.getpixel((x, y))
        blade = GRASS if ground == ImageColor.getrgb(LEAF) else LEAF
        tip = x + 2 if x % 2 else x
        draw.point((tip, y - 1), fill=blade)
        draw.line((x, y, x + 1, y), fill=blade)
        if x % 3 == 0:
            draw.point((x + 2, y - 1 if tip == x else y), fill=blade)
    for x, y in [(73, 226), (100, 219), (184, 238), (202, 214),
                 (292, 217), (349, 231), (397, 204), (446, 226)]:
        draw.point((x, y), fill=GOLD)
    for x, y in [(73, 226), (184, 238), (397, 204)]:
        draw.point((x - 1, y), fill=CREAM)


def main():
    scene = Image.new("RGB", SIZE, SKY[0])
    draw_sky(scene)
    for design, origin, scale in [
        (DRIFT, (86, 52), 0.50), (LOW_BANK, (172, 32), 0.92),
        (DRIFT, (287, 13), 0.70), (CUMULUS, (371, 76), 0.99),
        (DRIFT, (58, 104), 0.31), (LOW_BANK, (228, 99), 0.41),
        (CUMULUS, (315, 111), 0.29),
    ]:
        draw_cloud(scene, design, origin, scale)
    draw_mountains(ImageDraw.Draw(scene))
    draw_meadow(scene)

    desktop = scene.resize((1920, 1080), Image.Resampling.NEAREST)
    desktop.save(WALLPAPER, lossless=True, method=6)
    phone = desktop.crop((560, 0, 1060, desktop.height))
    gutter = 12
    preview = Image.new("RGB", (desktop.width + gutter + phone.width, desktop.height), WHITE)
    preview.paste(desktop)
    preview.paste(phone, (desktop.width + gutter, 0))
    preview.save(HERE / "wallpaper-preview.png")


if __name__ == "__main__":
    main()
