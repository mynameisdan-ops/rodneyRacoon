import { boardAnswer, serveBrain } from '../../../board/brain';
import { chessBrain } from './brain';

serveBrain(boardAnswer(chessBrain));
