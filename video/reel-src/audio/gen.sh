#!/bin/bash
music(){ curl -sS -X POST "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192" -H "xi-api-key: dummy" -H "Content-Type: application/json" -d "$2" -o "$1" -w "$1 %{http_code}\n"; }
sfx(){ curl -sS -X POST "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192" -H "xi-api-key: dummy" -H "Content-Type: application/json" -d "{\"text\":\"$2\",\"duration_seconds\":$3,\"prompt_influence\":0.6}" -o "$1" -w "$1 %{http_code}\n"; }
music music_a.mp3 '{"prompt":"Instrumental cinematic sports commercial trailer music, exactly 120 BPM, 4/4, dark and premium. Starts with two seconds of near silence with a low ominous sub drone and one single huge deep impact hit. Then a tense rising build with ticking percussion for three seconds. At five seconds a hard drop into aggressive tribal war drums, punchy deep 808 sub bass, distorted low brass stabs and metallic anvil hits, driving and relentless. It intensifies with layered percussion and a heroic rising low string ostinato, reaching the biggest climax around second eighteen. It ends at second twenty-one with one massive final impact and a long dark reverb tail. No vocals, no melody-heavy synths, no corporate feel. Nike style performance ad.","music_length_ms":25000,"force_instrumental":true}' &
music music_b.mp3 '{"prompt":"Instrumental hybrid trailer percussion track for a premium calisthenics gym commercial, exactly 120 BPM. Minimal and heavy: deep sub bass pulses, huge taiko and tom hits, tight claps, gritty metallic strikes, dark analog bass growl, cinematic risers and braams. Sparse tense intro for the first four seconds, then full power groove, growing to a peak near the end, finishing with a single giant hit and reverb tail in the last three seconds. No vocals, no guitar, no happy melodies.","music_length_ms":25000,"force_instrumental":true}' &
sfx sfx_impact.mp3 "Huge cinematic deep sub bass impact boom with metallic resonance, trailer hit, long dark tail" 4 &
sfx sfx_whoosh.mp3 "Fast heavy cinematic whoosh swish transition, airy and deep" 1.2 &
sfx sfx_riser.mp3 "Cinematic tension riser building up, dark rising noise and tone ending abruptly" 3 &
sfx sfx_curtain.mp3 "Heavy plastic PVC strip curtain being pushed aside, rustling flaps, close up foley" 2 &
sfx sfx_breath.mp3 "Male athlete breathing heavily after intense exercise, close microphone, gym room ambience" 3 &
sfx sfx_bar.mp3 "Hands gripping a steel pull-up bar, metal clank and chalk, gym foley, single hit with ring" 1.5 &
sfx sfx_logo.mp3 "Signature sonic logo: sharp metallic blade slash followed by a deep warm sub boom and shimmering metallic ring out" 3.5 &
sfx sfx_steps.mp3 "Fast sprinting footsteps on artificial turf in a gym, running closer, sneakers" 2 &
sfx sfx_tap.mp3 "Soft crisp user interface tap click, glassy, short" 0.6 &
wait
