import { AnalystUsagePanel } from '@visin/frontend-core/analyst';
import { analystService } from '../services/analystService';

/** What the assistant has used and cost. */
export default function UsagePage() {
  return <AnalystUsagePanel service={analystService} />;
}
