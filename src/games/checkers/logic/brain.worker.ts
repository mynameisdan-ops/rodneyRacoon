import { boardAnswer, serveBrain } from '../../../board/brain';
import { checkersBrain } from './brain';

serveBrain(boardAnswer(checkersBrain));
