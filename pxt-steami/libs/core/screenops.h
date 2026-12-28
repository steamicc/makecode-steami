// The drawings of the screen blocks, on SteamiScreen. One file for the board (screen.cpp) and for the
// simulator, where it runs as WebAssembly (../../../tools/screen-simulator): what the simulator shows is
// what the board shows.
#pragma once

#include <math.h>
#include <string.h>

#include <SteamiScreen.h>
#include <SteamiScreenConst.h>

// The numbers used by screen.ts.
enum class ScreenOp {
    Clear = 0,
    Title = 1,
    Subtitle = 2,
    Text = 3,
    TextAt = 4,
    Value = 5,
    Gauge = 7,
    Bar = 8,
    Graph = 9,
    Menu = 10,
    Compass = 11,
    Watch = 12,
    Face = 13,
    Pixel = 15,
    Line = 16,
    Circle = 17,
    Rectangle = 18,
    Triangle = 19,
    Arc = 20,
    Decimals = 21,
    Info = 22,
    TextWidth = 23,
    TextHeight = 24,
    ToPixels = 25,
};

// The library writes three lines at most under the title; MicroPython writes as many as the program gives.
class LinesScreen : public SteamiScreen {
  public:
    using SteamiScreen::SteamiScreen;

    // The same place as in subtitle(): around the row S, then higher until every line fits the circle.
    void lines(const char *const *l, int count, SteamiRgb c) {
        subtitle(""); // draws nothing, but starts the screen
        const int32_t pitch = u(STEAMI_SUBTITLE_PITCH);
        int32_t widest = 0;
        for (int i = 0; i < count; i++) {
            const Run t = textRun(l[i], 0);
            const int32_t w = cellWidth(t, t.glyphs);
            if (w > widest)
                widest = w;
        }
        const int32_t row = resolveY(SteamiAt::S, widest, k());
        const int32_t highest = row - (count - 1) * pitch;
        int32_t y = row - (count - 1) * pitch / 2;
        while (y > highest && !fit(l, count, y, pitch))
            y--;
        for (int i = 0; i < count; i++) {
            Run t = textRun(l[i], y + i * pitch);
            t.glyphs = fitGlyphs(t);
            drawGlyphs(t, resolveX(SteamiAt::S, cellWidth(t, t.glyphs), t.f), c);
        }
    }

  private:
    Run textRun(const char *s, int32_t y) {
        Run t{s, glyphCount(s), y, Ink::TEXT, k()};
        t.face = faceFor(s, Ink::TEXT, t.f);
        return t;
    }

    bool fit(const char *const *l, int count, int32_t y, int32_t pitch) {
        for (int i = 0; i < count; i++) {
            const Run t = textRun(l[i], y + i * pitch);
            if (inkRows(t.s, t.glyphs, Ink::TEXT, t.face) != 0 && fitGlyphs(t) != t.glyphs)
                return false;
        }
        return true;
    }
};

class ScreenOps {
  public:
    LinesScreen screen;

    explicit ScreenOps(SteamiBoard &board = Steami) : screen(board) {}

    // Run an operation. `a` holds its `n` numbers, the colour first (0xRRGGBB); `s` and `t` its texts, never
    // null. Give the answer of the operations that have one.
    int run(ScreenOp op, const float *a, int n, char *s, const char *t) {
        const SteamiRgb c = color(at(a, n, 0));
        auto v = [&](int i) { return at(a, n, i); };
        auto i16 = [&](int i) { return static_cast<int16_t>(lroundf(limit(at(a, n, i), 32767))); };
        // A coordinate: on the grid of 128, the same on every board, or in pixels when number `unit` is 1.
        auto xy = [&](int i, int unit) {
            return at(a, n, unit) != 0 ? i16(i) : static_cast<int16_t>(screen.u(i16(i)));
        };
        switch (op) {
        case ScreenOp::Clear:
            screen.clear(c);
            break;
        case ScreenOp::Title:
            screen.title(s, c);
            break;
        case ScreenOp::Subtitle: {
            const char *l[10];
            const int count = split(s, l, 10);
            if (count > 3)
                screen.lines(l, count, c);
            else
                screen.subtitle(l[0], count > 1 ? l[1] : nullptr, count > 2 ? l[2] : nullptr, c);
            break;
        }
        case ScreenOp::Text:
            screen.text(s, place(v(1)), c, scale(v(2)));
            break;
        case ScreenOp::TextAt:
            screen.text(s, xy(1, 4), xy(2, 4), c, scale(v(3)));
            break;
        case ScreenOp::Value: {
            // JavaScript has one kind of number: a whole one shows no decimals, unless the program
            // chose how many it wants.
            const float x = v(1);
            const bool whole = !decimals && x == floorf(x) && fabsf(x) < 1e9f;
            screen.value(whole ? SteamiValue(static_cast<long>(x)) : SteamiValue(x), s, place(v(2)), t, c);
            break;
        }
        case ScreenOp::Gauge:
            screen.gauge(v(1), v(2), v(3), c, u8(static_cast<float>(screen.u(i16(4)))));
            break;
        case ScreenOp::Bar:
            screen.bar(v(1), v(2), i16(3), c);
            break;
        case ScreenOp::Graph:
            if (n > 3)
                screen.graph(a + 3, n - 3, v(1), v(2), c);
            break;
        case ScreenOp::Menu: {
            const char *l[32];
            const int count = split(s, l, 32);
            return screen.menu(l, count, static_cast<int>(limit(v(1), 32767)), c);
        }
        case ScreenOp::Compass:
            screen.compass(v(1), c);
            break;
        case ScreenOp::Watch:
            screen.watch(u8(v(1)), u8(v(2)), u8(v(3)), c);
            break;
        case ScreenOp::Face:
            if (v(1) >= 0 && v(1) <= static_cast<int>(SteamiFace::HEART))
                screen.face(static_cast<SteamiFace>(u8(v(1))), v(2) != 0, c);
            break;
        case ScreenOp::Pixel:
            // A point of the grid of 128 is more than one pixel on a bigger screen.
            if (v(3) != 0)
                screen.pixel(i16(1), i16(2), c);
            else
                screen.rect(xy(1, 3), xy(2, 3), width(v(1)), width(v(2)), c, true);
            break;
        case ScreenOp::Line:
            screen.line(xy(1, 5), xy(2, 5), xy(3, 5), xy(4, 5), c);
            break;
        case ScreenOp::Circle:
            screen.circle(xy(1, 5), xy(2, 5), xy(3, 5), c, v(4) != 0);
            break;
        case ScreenOp::Rectangle:
            screen.rect(xy(1, 6), xy(2, 6), xy(3, 6), xy(4, 6), c, v(5) != 0);
            break;
        case ScreenOp::Triangle:
            screen.triangle(xy(1, 8), xy(2, 8), xy(3, 8), xy(4, 8), xy(5, 8), xy(6, 8), c, v(7) != 0);
            break;
        case ScreenOp::Arc:
            screen.arc(xy(1, 7), xy(2, 7), xy(3, 7), i16(4), i16(5), c, u8(v(6)));
            break;
        case ScreenOp::Decimals:
            decimals = true;
            screen.setDecimals(u8(v(1)));
            break;
        case ScreenOp::Info:
            switch (static_cast<int>(v(1))) {
            case 0:
                return screen.width();
            case 1:
                return screen.height();
            case 2:
                return screen.centerX();
            case 3:
                return screen.centerY();
            case 4:
                return screen.radius();
            case 5:
                return screen.maxChars();
            default:
                return screen.isColor();
            }
        case ScreenOp::TextWidth:
            return screen.textWidth(s, scale(v(1)));
        case ScreenOp::TextHeight:
            return screen.textHeight(scale(v(1)));
        case ScreenOp::ToPixels:
            return screen.u(i16(1));
        default:
            break;
        }
        return 0;
    }

    static SteamiRgb color(float c) {
        const uint32_t rgb = c > 0 ? static_cast<uint32_t>(c) : 0;
        return SteamiRgb((rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255);
    }

  private:
    bool decimals = false;

    static float at(const float *a, int n, int i) { return i < n && !isnan(a[i]) ? a[i] : 0; }
    static float limit(float x, float most) { return x > most ? most : x < -most ? -most : x; }
    static uint8_t u8(float x) { return x > 0 ? static_cast<uint8_t>(lroundf(limit(x, 255))) : 0; }
    static uint8_t scale(float x) { return x >= 1 ? u8(x) : 1; }
    static SteamiAt place(float x) { return x >= 0 && x <= 8 ? static_cast<SteamiAt>(u8(x)) : SteamiAt::CENTER; }
    int16_t width(float x) {
        const int16_t i = static_cast<int16_t>(lroundf(limit(x, 32766)));
        const int16_t w = screen.u(i + 1) - screen.u(i);
        return w > 0 ? w : 1;
    }

    // Cut a text at its line feeds, in place.
    static int split(char *s, const char **lines, int most) {
        int count = 0;
        while (count < most) {
            lines[count++] = s;
            s = strchr(s, '\n');
            if (!s)
                break;
            *s++ = 0;
        }
        return count;
    }
};
