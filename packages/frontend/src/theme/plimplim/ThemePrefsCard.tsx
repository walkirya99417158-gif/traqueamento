import { Sparkles, Volume2, Wand2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { burst, chime } from './celebrate';
import { prefersReducedMotion, useThemePrefs } from './preferences';

/** Configurações do tema: animações, som e limite do alerta de gasto. */
export function ThemePrefsCard() {
  const { prefs, update, motion } = useThemePrefs();
  const reduced = prefersReducedMotion();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-gold" />
          Tema Plim Plim
        </CardTitle>
        <CardDescription>Animações, som e alertas visuais. Vale só para este navegador.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="plim-anim">Animações e comemorações</Label>
            <p className="text-xs text-muted-foreground">
              Confete nas novas vendas, estrelas nas metas, mascotes se mexendo.
              {reduced && ' Seu aparelho pediu menos movimento, então elas ficam desligadas.'}
            </p>
          </div>
          <Switch id="plim-anim" checked={prefs.animations} onCheckedChange={(v) => update({ animations: v })} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="plim-sound">Som comemorativo</Label>
            <p className="text-xs text-muted-foreground">Um toque curto quando chega venda nova ou meta.</p>
          </div>
          <Switch id="plim-sound" checked={prefs.sound} onCheckedChange={(v) => update({ sound: v })} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="plim-ads">Alerta de gasto com Ads</Label>
            <p className="text-xs text-muted-foreground">
              A Acuarella fica preocupada quando o gasto passa desta % do faturamento. 0 desliga.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Input
              id="plim-ads"
              type="number"
              min={0}
              max={1000}
              className="w-20 text-right"
              value={prefs.adsAlertPct}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n) && n >= 0 && n <= 1000) update({ adsAlertPct: n });
              }}
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!motion}
            onClick={() => burst('confetti')}
          >
            <Wand2 className="mr-1.5 h-4 w-4" /> Testar confete
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => chime()}>
            <Volume2 className="mr-1.5 h-4 w-4" /> Testar som
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
