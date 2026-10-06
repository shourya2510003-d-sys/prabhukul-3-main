import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Generate imports
imports = """
// Auto-generated imports
import hingGoli1 from '../assets/images/hing-goli/img-1.png';
import hingGoli2 from '../assets/images/hing-goli/img-2.png';
import hingGoli3 from '../assets/images/hing-goli/img-3.png';
import hingGoli4 from '../assets/images/hing-goli/img-4.png';
import hingGoli5 from '../assets/images/hing-goli/img-5.png';
import hingGoli6 from '../assets/images/hing-goli/img-6.png';
import hingGoli7 from '../assets/images/hing-goli/img-7.png';
import hingGoli8 from '../assets/images/hing-goli/img-8.png';
import hingGoli9 from '../assets/images/hing-goli/img-9.png';
import hingGoli10 from '../assets/images/hing-goli/img-10.png';

import hingSelect1 from '../assets/images/hing-download4/select/img-1.png';
import hingSelect2 from '../assets/images/hing-download4/select/img-2.png';
import hingSelect3 from '../assets/images/hing-download4/select/img-3.png';
import hingSelect4 from '../assets/images/hing-download4/select/img-4.png';
import hingSelect5 from '../assets/images/hing-download4/select/img-5.png';
import hingSelect6 from '../assets/images/hing-download4/select/img-6.png';
import hingSelect7 from '../assets/images/hing-download4/select/img-7.png';
import hingSelect8 from '../assets/images/hing-download4/select/img-8.png';
import hingSelect9 from '../assets/images/hing-download4/select/img-9.png';
import hingSelect10 from '../assets/images/hing-download4/select/img-10.png';
import hingSelect11 from '../assets/images/hing-download4/select/img-11.png';
import hingSelect12 from '../assets/images/hing-download4/select/img-12.png';
import hingSelect13 from '../assets/images/hing-download4/select/img-13.png';
import hingSelect14 from '../assets/images/hing-download4/select/img-14.png';
import hingSelect15 from '../assets/images/hing-download4/select/img-15.png';
import hingSelect16 from '../assets/images/hing-download4/select/img-16.png';
import hingSelect17 from '../assets/images/hing-download4/select/img-17.png';
import hingSelect18 from '../assets/images/hing-download4/select/img-18.png';
import hingSelect19 from '../assets/images/hing-download4/select/img-19.png';
import hingSelect20 from '../assets/images/hing-download4/select/img-20.png';

import hingSpecial1 from '../assets/images/hing-special-jar/img-1.png';
import hingSpecial2 from '../assets/images/hing-special-jar/img-2.png';
import hingSpecial3 from '../assets/images/hing-special-jar/img-3.png';
import hingSpecial4 from '../assets/images/hing-special-jar/img-4.png';
import hingSpecial5 from '../assets/images/hing-special-jar/img-5.png';
import hingSpecial6 from '../assets/images/hing-special-jar/img-6.png';
import hingSpecial7 from '../assets/images/hing-special-jar/img-7.png';
import hingSpecial8 from '../assets/images/hing-special-jar/img-8.png';
import hingSpecial9 from '../assets/images/hing-special-jar/img-9.png';
import hingSpecial10 from '../assets/images/hing-special-jar/img-10.png';
import hingSpecial11 from '../assets/images/hing-special-jar/img-11.png';
import hingSpecial12 from '../assets/images/hing-special-jar/img-12.png';
import hingSpecial13 from '../assets/images/hing-special-jar/img-13.png';
import hingSpecial14 from '../assets/images/hing-special-jar/img-14.png';
import hingSpecial15 from '../assets/images/hing-special-jar/img-15.png';
import hingSpecial16 from '../assets/images/hing-special-jar/img-16.png';
import hingSpecial17 from '../assets/images/hing-special-jar/img-17.png';
import hingSpecial18 from '../assets/images/hing-special-jar/img-18.png';
import hingSpecial19 from '../assets/images/hing-special-jar/img-19.png';
import hingSpecial20 from '../assets/images/hing-special-jar/img-20.png';
import hingSpecial21 from '../assets/images/hing-special-jar/img-21.png';
import hingSpecial22 from '../assets/images/hing-special-jar/img-22.png';

import hingDana1 from '../assets/images/hing-dana/img-1.png';
import hingDana2 from '../assets/images/hing-dana/img-2.png';
import hingDana3 from '../assets/images/hing-dana/img-3.png';
import hingDana4 from '../assets/images/hing-dana/img-4.png';
import hingDana5 from '../assets/images/hing-dana/img-5.png';
import hingDana6 from '../assets/images/hing-dana/img-6.png';
import hingDana7 from '../assets/images/hing-dana/img-7.png';
import hingDana8 from '../assets/images/hing-dana/img-8.png';
import hingDana9 from '../assets/images/hing-dana/img-9.png';
import hingDana10 from '../assets/images/hing-dana/img-10.png';
import hingDana11 from '../assets/images/hing-dana/img-11.png';
import hingDana12 from '../assets/images/hing-dana/img-12.png';

import amlaCandy1 from '../assets/images/digestives-download6/amlaCandy/img-1.png';
import amlaCandy2 from '../assets/images/digestives-download6/amlaCandy/img-2.png';
import amlaCandy3 from '../assets/images/digestives-download6/amlaCandy/img-3.png';

import aamPapad1 from '../assets/images/digestives-download5/aamPapad/img-1.png';
import aamPapad2 from '../assets/images/digestives-download5/aamPapad/img-2.png';
import aamPapad3 from '../assets/images/digestives-download5/aamPapad/img-3.png';
import aamPapad4 from '../assets/images/digestives-download5/aamPapad/img-4.png';
import aamPapad5 from '../assets/images/digestives-download5/aamPapad/img-5.png';
import aamPapad6 from '../assets/images/digestives-download5/aamPapad/img-6.png';

import hingPeda1 from '../assets/images/digestives-download5/hingPeda/img-1.png';
import hingPeda2 from '../assets/images/digestives-download5/hingPeda/img-2.png';
import hingPeda3 from '../assets/images/digestives-download5/hingPeda/img-3.png';
import hingPeda4 from '../assets/images/digestives-download5/hingPeda/img-4.png';
import hingPeda5 from '../assets/images/digestives-download5/hingPeda/img-5.png';
import hingPeda6 from '../assets/images/digestives-download5/hingPeda/img-6.png';

import pudinaWati1 from '../assets/images/digestives-download5/pudinaWati/img-1.png';
import pudinaWati2 from '../assets/images/digestives-download5/pudinaWati/img-2.png';
import pudinaWati3 from '../assets/images/digestives-download5/pudinaWati/img-3.png';
import pudinaWati4 from '../assets/images/digestives-download5/pudinaWati/img-4.png';

import candy1 from '../assets/images/digestives-download5/candy/img-1.png';
import candy2 from '../assets/images/digestives-download5/candy/img-2.png';
import candy3 from '../assets/images/digestives-download5/candy/img-3.png';

import patharHajam1 from '../assets/images/digestives-download5/patharHajam/img-1.png';
import patharHajam2 from '../assets/images/digestives-download5/patharHajam/img-2.png';
import patharHajam3 from '../assets/images/digestives-download5/patharHajam/img-3.png';
import patharHajam4 from '../assets/images/digestives-download5/patharHajam/img-4.png';

import anardana1 from '../assets/images/digestives-download5/anardana/img-1.png';
import anardana2 from '../assets/images/digestives-download5/anardana/img-2.png';
import anardana3 from '../assets/images/digestives-download5/anardana/img-3.png';
import anardana4 from '../assets/images/digestives-download5/anardana/img-4.png';
import anardana5 from '../assets/images/digestives-download5/anardana/img-5.png';

"""

content = imports + content

with open('src/data/catalog.js', 'w') as f:
    f.write(content)
