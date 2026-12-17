import { describe, expect, it } from 'vitest';
import { newCase, access, type Account } from '../../src/enterprise/case';
import { reviewConsultation, consultationScript, ownConsultation, professionalNote } from '../../src/enterprise/consultation';
import { createAssets } from '../../src/enterprise/assets';
import { report } from '../../src/enterprise/report';
import { introduction, journey } from '../../src/enterprise/intro';

describe('FINAL-AT01–04/13 · preventive consultation and independent personal handoff', () => {
  for (const lang of ['ja','en'] as const) {
    const s = newCase('UC-013',lang);
    it(lang + ' · introduces ten steps and both endpoints to each featured person', () => {
      expect(journey).toHaveLength(10);
      for (const person of ['A','B','C']) {
        const text = introduction(lang).filter(scene=>scene.subject===person).map(scene=>scene.text+' '+scene.answer).join(' ');
        expect(text).toMatch(/①|01 ·/);
        expect(text).toMatch(/⑩|10/);
      }
      expect(consultationScript(s)).toHaveLength(6);
    });
    it(lang + ' · H can access the source only for its assigned case, purpose and modeled day', () => {
      const note = professionalNote(s, 'H', 'consult');
      expect(note.length).toBeGreaterThan(10);
      for (const role of ['W','O','A','R','X','outside'] as Account[]) expect(professionalNote(s, role, 'consult')).toBe('');
      expect(professionalNote({...s, accessPaused:true},'H','consult')).toBe('');
      expect(professionalNote({...s, id:'another'},'H','consult')).toBe('');
      expect(professionalNote({...s, day:'2027-01-05'},'H','consult')).toBe('');
      expect(professionalNote({...s, day:'2027-01-03'},'H','consult')).toBe('');
      expect(professionalNote(s,'H','resource')).toBe('');
      expect(professionalNote(newCase('UC-007',lang),'H','consult')).toBe('');
      for (const role of ['W','H','O','A','R','X','outside'] as Account[]) {
        expect(JSON.stringify(report(s,role,[],createAssets(s.id)))).not.toContain(note);
      }
    });
    it(lang + ' · carries only selected functional catalog answers and keeps the route private', () => {
      const raw = 'D0_SENTINEL_PRIVATE_NOTE';
      const path = reviewConsultation(s,'W','simulated_held',{desired:['focus'],point:[raw],current:[raw]});
      expect(path?.functional).toEqual({desired:['focus']});
      expect(JSON.stringify(path)).not.toContain(raw);
      expect(ownConsultation(s,'W',path)).toBe(path);
      expect(ownConsultation(newCase('UC-007',lang),'W',path)).toBeUndefined();
      for (const role of ['O','H','A','R','X','outside'] as Account[]) {
        expect(ownConsultation(s,role,path)).toBeUndefined();
        expect(reviewConsultation(s,role,'simulated_held')).toBeUndefined();
      }
      for (const status of ['skipped','deferred','declined','not_started'] as const) {
        expect(reviewConsultation(s,'W',status,{desired:['focus']})).toMatchObject({status,functional:{}});
      }
      expect(s.contexts).toEqual([]);
      expect(s.events).toEqual([]);
      expect(access(s,'O','meeting')).toBeUndefined();
    });
  }
});
