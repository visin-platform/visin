import { AnalystSetup } from '@visin/frontend-core/analyst';
import ViviPublicPage from '../components/ViviPublicPage';
import { analystService } from '../services/analystService';

/** How the assistant is set up, with what only Administration offers: its public page and a model per audience. */
export default function ViviPage() {
  return <AnalystSetup service={analystService} audienceModels publicPage={<ViviPublicPage />} />;
}
