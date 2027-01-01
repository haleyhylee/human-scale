# Human Scale

**A 3D online mock-up for checking a product's size against real people**

사람을 기준으로 제품의 크기를 확인하는 3D 온라인 목업

Site: https://human-scale.vercel.app/

## About

### "How big should this be?"

It is the first question an industrial designer faces. Answering it means looking up the sizes of similar products and human body measurements one by one, then finding a mannequin 3D file and fitting it in — all before design even begins. Numbers on a drawing rarely give a feel for scale, and physical mock-ups take time and money. Human Scale brings all of this into one place, so the check is quick and thorough.

The same product feels different to different people. Depending on sex, age, build and ability, it may be out of reach, hard to grip or uncomfortable. Here, a range of people hold, press and open the product, and problems are pointed out early. The aim is to bring universal design into the very first stage of a project, and, in time, to have AI check for these issues and suggest improvements first.

From there, design starts right away: export the product with the person as a 3D file and begin designing at the right size. You can also bring in your own 3D design and set it beside a person.

It is not only for designers. Anyone with a product in mind, from a sheet of paper to a cabinet, can see its size and feel before it is made: put your own images on paper and phone mock-ups, and look around from many angles, including first person.

## Screens

![The product list: products by category, with a preview of a person using the one pointed at](docs/01-product-list.png)

The product list: about 500 products in over 1,100 types and sizes, by category. Point at one to see a person using it at once; step through products or categories with the arrows, or bring in your own 3D model.<br>
제품 고르기: 약 500종(모양·크기까지 1,100가지 이상)의 제품을 카테고리별로 모았습니다. 마우스를 올리면 사람이 그 제품을 쓰는 모습이 바로 보이고, 화살표로 제품이나 카테고리를 넘겨 볼 수 있습니다. 내 3D 모델도 여기서 불러옵니다.

| | |
|---|---|
| ![A child reaching the controls of a humidifier on a plinth](docs/02-child-humidifier.png) | ![A hand on a vertical mouse, from above](docs/03-vertical-mouse-grip.png) |
| A child reaching a humidifier's controls<br>어린이가 가습기 조작부에 손을 뻗는 모습 | Holding a vertical mouse, from above<br>버티컬 마우스 쥐기 — 위에서 본 모습 |
| ![A wheelchair user at a microwave on the counter](docs/04-wheelchair-microwave.png) | ![A foldable phone held open, in first person](docs/05-first-person-foldable.png) |
| Wheelchair user at a microwave<br>휠체어 사용자의 전자레인지 사용 | First person, through the user's eyes<br>사용자의 눈으로 본 1인칭 시점 |

## What it does

- **Many people:** adult women and men, teens, children, older people and wheelchair users, built from real body-measurement data; the build follows height and weight (15–200 kg). No mannequin files to find.
- **Real product sizes:** phones, laptops, appliances, furniture, paper, buildings and more, sized from products on sale or standards. The model names and sizes behind each one show in the size comparison; the source links are in `tools/market-sizes-sources.json`. Where no real product was found, the size is marked as an estimate.
- **Quick to choose:** about 500 products in 22 categories, or type a word or a sentence ("a child on a treadmill") to set the whole scene; point at one and a person is shown using it before you pick. On a phone, a tap shows it in use in the main view.
- **Use in motion:** play holding, pressing, opening and sitting.
- **Universal design checks:** whether the hand reaches, whether it fits one hand, whether height and distance suit each person; show the reach range, or put two people side by side.
- **Compare sizes:** every size of a product side by side (suitcases 20–30"), outlines of real products' sizes over yours, and fit checks such as airline cabin bags and kitchen clearances.
- **Save and share scenes:** keep the whole setup as a code or a link, and browse scenes others have shared.
- **3D in and out:** bring in your own design; export the scene with the person as 3DM (NURBS surfaces or meshes), OBJ or STL, already at the right size, in layers (Product by part / Person / Scene). Or copy a Python script that puts the model straight into Rhino.
- **Vector drawings:** the lines you see, as SVG (Illustrator, Figma) and DXF (CAD), in layers; front, side and top views come out 1:1 in millimetres.
- **Your images on mock-ups:** paper, phones, book covers.
- **Views:** front, side, top, perspective, isometric and first person; render, line-drawing and wireframe looks; image export.
- **Actual size on screen:** set it once against a ruler, and the product shows at real size on your monitor.
- **Guestbook:** leave a note on the site, no sign-in needed.

---

# 한국어

## 소개

### "이 제품은 어느 정도 크기여야 할까?"

산업디자이너가 디자인을 시작하기 전 가장 먼저 부딪히는 질문입니다. 이를 확인하려면 비슷한 제품의 크기와 사람의 신체 치수를 하나하나 찾아보고, 마네킹 3D 파일을 구해 불러와 맞춰 보는 데만 꽤 많은 시간이 걸립니다. 도면 위 숫자만으로는 감이 잘 오지 않고, 실물 목업을 만들기엔 시간과 비용이 듭니다. Human Scale은 이 과정을 한곳에 모아, 스케일 감각을 빠르고 꼼꼼하게 확인하기 위해 만들었습니다.

같은 제품도 사람에 따라 다르게 느껴집니다. 성별과 나이, 체형, 장애 여부에 따라 누군가에게는 손이 닿지 않거나, 쥐기 어렵거나, 불편할 수 있습니다. Human Scale에서는 다양한 사람이 제품을 직접 쥐고, 누르고, 펼쳐 보며, 생길 수 있는 불편함을 미리 짚어 줍니다. 더 많은 사람이 불편 없이 쓸 수 있는 유니버설 디자인을 디자인 초기부터 확인하는 것, 앞으로는 AI가 이를 점검하고 개선 방향을 먼저 제안하는 것까지 목표로 하고 있습니다.

확인이 끝나면 바로 디자인으로 이어집니다. 사람과 함께 있는 제품을 3D 파일로 내보내면, 크기가 이미 맞춰진 상태에서 곧바로 디자인을 시작할 수 있습니다. 반대로 직접 디자인한 3D 파일을 불러와 사람 옆에 놓아 볼 수도 있습니다.

디자이너가 아니어도 괜찮습니다. 종이 한 장, 수납장 하나처럼 원하는 제품이 있다면, 실물로 만들기 전에 그 크기와 느낌을 미리 확인해 보세요. 종이나 스마트폰에 내 이미지를 입혀 보고, 여러 시점과 사용자의 눈높이인 1인칭 시점으로 둘러볼 수 있습니다.

## 할 수 있는 것

- **다양한 사람:** 성인 여성·남성, 청소년, 어린이, 노인, 휠체어 사용자. 실제 신체 치수 자료를 바탕으로, 키와 몸무게(15–200kg)에 따라 체형이 바뀝니다. 마네킹 파일을 따로 구할 필요가 없습니다.
- **제품 크기 예시:** 휴대폰, 노트북, 가전, 가구, 종이, 건축물까지 실제 판매 제품이나 규격을 찾아 크기를 잡았습니다. 근거가 된 모델명과 치수는 사이트의 크기 비교에서 보이고, 출처 주소는 `tools/market-sizes-sources.json`에 있습니다. 실제 제품을 찾지 못한 크기는 추정값으로 표시합니다.
- **쉬운 제품 고르기:** 약 500종의 제품을 22개 카테고리로 모았습니다. 제품명이나 문장("어린이가 러닝머신에 올라가면")을 입력하면 장면이 한 번에 맞춰집니다. 마우스를 올리면 고르기 전에 사람이 쓰는 모습을 미리 볼 수 있고, 휴대폰에서는 누르면 바로 메인 화면에서 쓰는 모습이 보입니다.
- **실제 사용 동작:** 쥐기, 누르기, 펼치기, 앉기 같은 동작을 재생해 봅니다.
- **유니버설 디자인 점검:** 손이 닿는지, 한 손으로 쥘 수 있는지, 높이와 거리가 적당한지 다양한 사람 기준으로 바로 알려 줍니다. 손이 닿는 범위를 표시하거나 두 사람을 나란히 놓고 비교할 수 있습니다.
- **크기 비교:** 같은 제품의 여러 크기를 나란히(캐리어 20–30인치), 실제 판매 제품 크기를 윤곽선으로 겹쳐 보고, 기내 반입이나 주방 통로 간격 같은 기준도 확인합니다.
- **장면 저장·공유:** 설정 전체를 코드나 링크로 저장하고, 다른 사람이 공유한 장면을 둘러봅니다.
- **3D 파일 불러오기·내보내기:** 내 디자인 파일을 불러오고, 사람과 함께 있는 장면을 크기가 맞춰진 3DM(NURBS 면 또는 메시)·OBJ·STL로 내보냅니다. 레이어가 나뉘어 있습니다(Product 부품별 / Person / Scene). 라이노에 붙여넣으면 모델이 바로 생기는 파이썬 코드도 복사할 수 있습니다.
- **벡터 도면:** 보이는 선 그대로 SVG(일러스트·피그마)와 DXF(캐드)로 받습니다. 레이어가 나뉘어 있고, 정면·측면·평면은 1:1 mm 도면입니다.
- **내 이미지 목업:** 종이, 스마트폰, 책 표지 등에 내 이미지를 입혀 봅니다.
- **다양한 시점:** 정면·측면·평면·투시·아이소·1인칭 시점, 렌더·선화·와이어 모드, 이미지 저장.
- **실제 크기 화면 표시:** 자를 대고 한 번 맞추면 모니터 위에 제품이 실물 크기로 보입니다.
- **방명록:** 로그인 없이 사이트에서 바로 의견을 남길 수 있습니다.

---

- Single HTML file (`index.html`); the 3D is drawn in the visitor's browser with three.js.
