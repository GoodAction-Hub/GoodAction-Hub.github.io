'use client';

import { Loader2, WandSparkles } from 'lucide-react';
import { observer } from 'mobx-react';
import { Component, type ContextType } from 'react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { I18nContext } from '@/i18n/context';
import type { BitesRestaurant } from '@/lib/bitesCatalog';
import { FoodRecommendationModel } from '@/lib/FoodRecommendationModel';
import { cn } from '@/lib/utils';

function RecommendationCard({ restaurant }: { restaurant: BitesRestaurant }) {
  const { name, address, tags, description } = restaurant;
  return (
    <div className="space-y-1">
      <div className="font-semibold text-base">{name}</div>
      <div className="text-sm text-gray-600">{address}</div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Badge variant="secondary" key={tag}>
            {tag}
          </Badge>
        ))}
      </div>
      <div className="text-sm text-gray-700">{description}</div>
    </div>
  );
}

@observer
export class FoodAIDialog extends Component<{ catalog: BitesRestaurant[] }> {
  static contextType = I18nContext;
  declare context: ContextType<typeof I18nContext>;

  private model = new FoodRecommendationModel();

  componentWillUnmount() {
    this.model.cancel();
  }

  private renderContent() {
    const { t } = this.context;
    const model = this.model;
    const loading = model.status !== 'idle';

    return (
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('bites.ai_dialog.title')}</DialogTitle>
          <DialogDescription>
            {t('bites.ai_dialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="bf-location">
              {t('bites.ai_dialog.labels.location')}
            </Label>
            <Input
              id="bf-location"
              placeholder={t('bites.ai_dialog.placeholders.location')}
              value={model.location}
              disabled={loading}
              onChange={({ target }) => model.setLocation(target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bf-preferences">
              {t('bites.ai_dialog.labels.preferences')}
            </Label>
            <textarea
              id="bf-preferences"
              className={cn(
                'min-h-[90px] rounded-xl border border-white/20 bg-white/80 px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                'dark:bg-gray-800/80',
              )}
              placeholder={t('bites.ai_dialog.placeholders.preferences')}
              value={model.preferences}
              disabled={loading}
              onChange={({ target }) => model.setPreferences(target.value)}
            />
          </div>

          <fieldset className="flex flex-wrap gap-4 text-sm">
            <legend>{t('bites.ai_dialog.labels.accessibility')}</legend>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={model.deafFriendly}
                disabled={loading}
                onChange={({ target }) =>
                  model.setAccessibility('deafFriendly', target.checked)
                }
              />
              {t('bites.filters.hearing')}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={model.blindFriendly}
                disabled={loading}
                onChange={({ target }) =>
                  model.setAccessibility('blindFriendly', target.checked)
                }
              />
              {t('bites.filters.visual')}
            </label>
          </fieldset>

          <div className="flex items-center gap-3">
            <Button
              disabled={loading || !model.location.trim()}
              onClick={() => model.submit(this.props.catalog)}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t('bites.ai_dialog.actions.generating')}
                </>
              ) : (
                t('bites.ai_dialog.actions.generate')
              )}
            </Button>
            {loading && (
              <Button variant="secondary" onClick={() => model.cancel()}>
                {t('bites.ai_dialog.actions.cancel')}
              </Button>
            )}
            <DialogClose asChild>
              <Button variant="secondary">
                {t('bites.ai_dialog.actions.close')}
              </Button>
            </DialogClose>
          </div>

          {loading && (
            <p role="status" className="text-sm">
              {model.status === 'loading'
                ? t('bites.ai_dialog.status.loading')
                : t('bites.ai_dialog.status.ranking')}
              {model.status === 'loading' && model.progress !== null
                ? ` ${model.progress}%`
                : ''}
            </p>
          )}
          {model.notice && (
            <p role="status" className="text-sm">
              {t(`bites.ai_dialog.notices.${model.notice}`)}
            </p>
          )}

          {model.results.length > 0 && (
            <Card>
              <CardContent className="space-y-4">
                {model.results.map((restaurant) => (
                  <RecommendationCard
                    key={restaurant.id}
                    restaurant={restaurant}
                  />
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    );
  }

  render() {
    const { t } = this.context;
    const { model } = this;
    return (
      <div>
        <Dialog open={model.open} onOpenChange={(open) => model.setOpen(open)}>
          <DialogTrigger asChild>
            <Button
              className="fixed bottom-6 right-6 z-50 shadow-xl"
              aria-label={t('bites.labels.ai_recommend')}
            >
              <WandSparkles className="mr-2 h-4 w-4" />
              {t('bites.labels.ai_recommend')}
            </Button>
          </DialogTrigger>
          {this.renderContent()}
        </Dialog>
      </div>
    );
  }
}
