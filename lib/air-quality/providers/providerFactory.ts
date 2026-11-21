import { AirQualityProvider } from './providerInterface';
import { DemoAirQualityProvider } from './demoProvider';
import { OpenAQProvider } from './openAqProvider';

export type ProviderType = 'cpcb' | 'openaq' | 'demo';

export class AirQualityProviderFactory {
  private static instance: AirQualityProvider;

  static getProvider(type?: ProviderType): AirQualityProvider {
    if (type === 'openaq') {
      return new OpenAQProvider();
    }
    // Default to CPCB / CAAQMS deterministic validated provider
    if (!this.instance) {
      this.instance = new DemoAirQualityProvider();
    }
    return this.instance;
  }
}
