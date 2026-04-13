from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Question(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    options: List[str]
    correct_answer: int
    difficulty: int
    category: str
    explanation: Optional[str] = None

class LeaderboardEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_name: str
    final_level: int
    final_score: int
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class LeaderboardCreate(BaseModel):
    player_name: str
    final_level: int
    final_score: int

# Questions data
QUESTIONS = [
    {"id":"d9eb03d9-77be-467f-9363-8e9468f18ba8","question":"ما معنى كلمة 'الدُّخُول'؟","options":["موضع به من زرعه","جبل يمنع عُربًا","نوع من الطعام","مكان مرتفع"],"correct_answer":0,"difficulty":1,"category":"مفردات"},
    {"id":"674d3725-0b8f-4887-a18f-d059539d649a","question":"ما معنى 'حومل'؟","options":["جبل صغير","جبل يمنع عُربًا من الدخول","سهل واسع","وادي عميق"],"correct_answer":1,"difficulty":1,"category":"مفردات"},
    {"id":"7847e074-eb34-4f04-92b8-f21911d3fef7","question":"ما معنى 'سِقْط اللِّوَى'؟","options":["بكاء شديد","مكان بعيد","نوع من الشجر","حبل قوي"],"correct_answer":1,"difficulty":1,"category":"مفردات"},
    {"id":"8955d915-07aa-4ba8-a2be-c49678eabe11","question":"ما معنى 'غدا الصبين'؟","options":["صباح الخير","طعام الصباح","صبيحة زراق الآحية","وقت الظهيرة"],"correct_answer":2,"difficulty":1,"category":"مفردات"},
    {"id":"779cf7ae-768b-42d8-9309-b9ef7c03ad94","question":"ما معنى 'سبرات'؟","options":["أنواع من الخيل","نوع من شجر الفلح المعروف","جبال عالية","طيور مهاجرة"],"correct_answer":1,"difficulty":1,"category":"مفردات"},
    {"id":"ba24f9da-3815-43e6-967c-0945cc933d41","question":"ما معنى 'الأرام'؟","options":["الحجارة","الظباء البيض","الجبال","الأشجار"],"correct_answer":1,"difficulty":1,"category":"مفردات"},
    {"id":"e974faca-6fdf-479c-8b9f-9415b4f612e4","question":"ما معنى كلمة 'مَجْد'؟","options":["نافع","قوي","طويل","كريم"],"correct_answer":0,"difficulty":1,"category":"مفردات"},
    {"id":"d1af771f-2487-4538-bc05-5b0dd157a5ae","question":"ما معنى 'مِلَّتي'؟","options":["قبيلتي","مذهبي","عائلتي","بلدتي"],"correct_answer":1,"difficulty":1,"category":"مفردات"},
    {"id":"751d46cf-83d0-4b17-bf96-af65df2df879","question":"ما معنى 'الوصات'؟","options":["الأشجار الكبيرة","ساحة الدار","النساء الجميلات","الجبال المرتفعة"],"correct_answer":1,"difficulty":2,"category":"مفردات"},
    {"id":"ac2d9380-7b12-47ca-823a-fb4ba55339df","question":"ما معنى 'الفَعَان'؟","options":["الطعام الكثير","أرض واسعة سهلة مستوية","الحيوانات البرية","السيوف الحادة"],"correct_answer":1,"difficulty":2,"category":"مفردات"},
    {"id":"3fa37ef1-dbfa-4761-a09f-a868779468d5","question":"ما معنى 'ناقف الحَنظَل'؟","options":["الذي يأكل التمر","الذي يقطع الشجر","الذي يفتح ثمر الحنظل","الذي يزرع النخيل"],"correct_answer":2,"difficulty":2,"category":"مفردات"},
    {"id":"ab65f034-b2d8-4df0-bfaa-922608ae1deb","question":"ما معنى 'أَزْمَعَتْ'؟","options":["تراجعت","نويت","عادت","بقيت"],"correct_answer":1,"difficulty":2,"category":"مفردات"},
    {"id":"31093f99-75e0-48d8-9039-cea4034f406b","question":"ما معنى 'صَرْمِي'؟","options":["قطعي","وصلي","لقائي","فراقي"],"correct_answer":3,"difficulty":2,"category":"مفردات"},
    {"id":"5bd95e21-fa33-41db-8fb7-3a9f27645dce","question":"ما معنى 'قِطْري بصليه'؟","options":["اتركني","مد ظهره بثقال","اقترب مني","ابتعد عني"],"correct_answer":1,"difficulty":2,"category":"مفردات"},
    {"id":"8af80263-8b9f-4a34-b156-0a6005ee3edc","question":"ما معنى 'نَوْح'؟","options":["الفرح الشديد","النوم العميق","البكاء بصوت مرتفع على الميت","الصمت الطويل"],"correct_answer":2,"difficulty":2,"category":"مفردات"},
    {"id":"046622d6-5152-4538-a91d-0c6c65da0cbe","question":"ما معنى 'تَرَنَّم'؟","options":["البكاء بحرقة","الغناء بصوت جميل","الكلام بصوت عالٍ","الهمس بهدوء"],"correct_answer":1,"difficulty":2,"category":"مفردات"},
    {"id":"40ac936c-deed-4ade-8e8e-06ac612864fc","question":"من هو أصغر أبناء حجر بن الحارث؟","options":["طرفة بن العبد","عنترة بن شداد","امرؤ القيس","لبيد بن ربيعة"],"correct_answer":2,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"66640535-05ea-4a66-81ed-ca8b58a67e2a","question":"ما الموقف الذي غيّر حياة امرئ القيس من اللهو إلى الجد؟","options":["موت والدته","قتل قومه لوالده","خسارة ماله","مرضه الشديد"],"correct_answer":1,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"893a8db1-131f-4f73-a4e2-68224727a947","question":"ما مكانة امرئ القيس الشعرية؟","options":["أشجع الشعراء","أجود الشعراء","أكرم الشعراء","أحكم الشعراء"],"correct_answer":1,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"cfaa04f2-8eaa-44f2-b261-70a2b73ae4bb","question":"بماذا عُرف امرؤ القيس من صفاته؟","options":["الكرم","العناد","الحكمة","التواضع"],"correct_answer":1,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"d2dda7c2-ce21-42f4-8eae-afa67e5b8650","question":"ما مناسبة قصيدة امرئ القيس؟","options":["رثاء والده","وصف الليل والخيل","مدح الملك","هجاء الأعداء"],"correct_answer":1,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"79d93e5b-a899-4c54-9326-ecc30a2580b6","question":"من هي محبوبة امرئ القيس التي ذكرها في قصيدته؟","options":["ليلى","عبلة","خولة","هند"],"correct_answer":2,"difficulty":3,"category":"شعراء جاهليون"},
    {"id":"e3a9eac2-3269-4ade-ae69-286e0d060bf7","question":"ما معنى 'النَّعْي'؟","options":["المدح والثناء","خبر وفاة شخص","دعوة للحرب","رسالة حب"],"correct_answer":1,"difficulty":3,"category":"مفردات"},
    {"id":"cc492776-48c5-4b2c-b310-e43803366059","question":"ما معنى 'البَشير'؟","options":["الحارس","الطبيب","المُبَشِّر بمقدم مولود","التاجر"],"correct_answer":2,"difficulty":3,"category":"مفردات"},
    {"id":"b144ca63-4732-44e0-814f-2a6aff1cf226","question":"كيف كانت حياة طرفة بن العبد؟","options":["عاش مترفًا","عاش يتيمًا وعانى من ظلم بني عمومته","عاش في القصور","عاش في الصحراء"],"correct_answer":1,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"a67dcb74-df1c-4d80-89bb-5dca76a2cbfb","question":"في أي عمر توفي طرفة بن العبد؟","options":["لم يبلغ الثلاثين","في الأربعين","في الخمسين","في العشرين"],"correct_answer":0,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"0fc9fa0a-25fd-42de-bcfa-2f28043ba37a","question":"لماذا كان شعر طرفة مليئًا بالحكمة؟","options":["لكبر سنه","لتعليمه الجيد","للتجارب التي عاشها","لنصائح والده"],"correct_answer":2,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"23224c32-5eb5-43b3-8294-4cc30dfc423a","question":"ما مناسبة قصيدة طرفة بن العبد؟","options":["فخره بنفسه وشكواه من ظلم بني عمومته","رثاء والده","مدح الملك","وصف الطبيعة"],"correct_answer":0,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"12d72185-a6b5-437f-a402-29acddc97c36","question":"من هي محبوبة طرفة بن العبد؟","options":["خولة","عبلة","ليلى","هند"],"correct_answer":1,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"c07f34fa-bf46-4f90-baee-d893b7bf49f3","question":"من الحكم في قصيدة طرفة: 'أن مصير كل إنسان...'؟","options":["للنجاح","للموت","للسعادة","للفقر"],"correct_answer":1,"difficulty":4,"category":"شعراء جاهليون"},
    {"id":"09e701f3-2026-4ff1-be10-6e2060c0741c","question":"ما معنى 'المَيّاد'؟","options":["السريع","المائل","القوي","الثابت"],"correct_answer":1,"difficulty":4,"category":"مفردات"},
    {"id":"43183e1b-c0df-4aee-bf31-cfcb74add7c5","question":"ما معنى 'الوَطْء'؟","options":["الضرب","الأكل","السير","النوم"],"correct_answer":2,"difficulty":4,"category":"مفردات"},
    {"id":"b7011b0e-7a86-4a48-afd9-571aaaaf86d9","question":"لماذا لم يعترف والد عنترة بنسبه؟","options":["لأنه ضعيف","لأن أمه جارية","لأنه جبان","لأنه فقير"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"c58c7a33-c266-4d34-9d98-1a7c0d78a7f6","question":"ما القول الذي غير حياة عنترة من العبودية للحرية؟","options":["قم واقتل","كر وأنت حر","اهرب بعيدًا","اذهب للحرب"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"bab716ea-1f7b-4b4f-9d72-e6dbada7a86c","question":"من هي محبوبة عنترة بن شداد؟","options":["خولة","عبلة","ليلى","هند"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"5c74d04a-6c40-42d0-8176-8d1ced3e8254","question":"ما مناسبة قصيدة عنترة؟","options":["رثاء أخيه","فخره بشجاعته في المعارك","مدح الملك","وصف الطبيعة"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"7abd0a22-b6ec-4c30-af32-b85cdc5e50c8","question":"ما الذي شفى نفس عنترة من الألم؟","options":["الثروة","اعتراف فرسان قومه بشجاعته","الزواج من عبلة","السفر بعيدًا"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"3f0e646e-d1ce-4150-95e7-09d2df5e22dc","question":"بم وصف عنترة نفسه في قصيدته؟","options":["بالكرم","بالشجاعة والعفة عن الغنائم","بالحكمة","بالغنى"],"correct_answer":1,"difficulty":5,"category":"شعراء جاهليون"},
    {"id":"a9f53aa4-e0af-45d2-ad6b-f4f4fa341112","question":"ما معنى 'أديم الأرض'؟","options":["باطن الأرض","الطبقة الأولى من الأرض","الجبال العالية","الأنهار الجارية"],"correct_answer":1,"difficulty":5,"category":"مفردات"},
    {"id":"6cff1a35-75f8-4764-ba46-bf0c84f0a1a5","question":"ما معنى 'رُوَيْداً'؟","options":["سريعاً","متمهلاً","غاضباً","فرحاً"],"correct_answer":1,"difficulty":5,"category":"مفردات"},
    {"id":"841c1791-ce22-4600-9b38-608f96da2872","question":"ما اسم الخنساء الحقيقي؟","options":["فاطمة بنت عمر","تماضر بنت عمر","عائشة بنت عمر","زينب بنت عمر"],"correct_answer":1,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"dc0b6963-d0da-4425-af43-2fcc0354c346","question":"من أي قبيلة كانت الخنساء؟","options":["بني أسد","بني تميم","بني نجد","بني هاشم"],"correct_answer":2,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"1ce5ec74-7e88-4e5f-8124-c44234e0a4f5","question":"كيف كان موقف الرسول ﷺ من شعر الخنساء؟","options":["لم يسمعه","كان يستنشدها ويعجب بشعرها","كان يرفضه","كان لا يهتم به"],"correct_answer":1,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"ed1a81cf-74a3-4a5f-bac6-5791f1d0f249","question":"من هو أخو الخنساء الذي رثته؟","options":["معاوية","صخر","عمر","زيد"],"correct_answer":1,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"7c83272b-b240-43f3-ab29-b698271b5a0e","question":"إلى من نسبت الخنساء وفاة أخيها؟","options":["للحرب","للدهر","للمرض","للعدو"],"correct_answer":1,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"06dd57b1-77f2-421c-a0aa-2dfd3fbf3456","question":"بم وصفت الخنساء أخاها صخر؟","options":["بالضعف","بالوالي والسيد والكرم ومساعدة المحتاج","بالبخل","بالجبن"],"correct_answer":1,"difficulty":6,"category":"شعراء جاهليون"},
    {"id":"c6cd97cb-3d08-47e2-a303-041a2f9ff385","question":"ما معنى 'اختيالاً'؟","options":["خائفاً","حزيناً","مغروراً","متواضعاً"],"correct_answer":2,"difficulty":6,"category":"مفردات"},
    {"id":"3abb54ab-93fc-4533-980c-2e478565f125","question":"ما معنى 'رُفات'؟","options":["ملابس قديمة","أسلحة حربية","أطعمة فاسدة","بقايا أجساد الموتى"],"correct_answer":3,"difficulty":6,"category":"مفردات"},
    {"id":"31b566f8-c343-4a71-a616-92d8fd1e3f5b","question":"ما مناسبة قصيدة لبيد بن ربيعة؟","options":["رثاء أخيه","فخره بمناقب ومزايا قومه","مدح الخليفة","وصف الحرب"],"correct_answer":1,"difficulty":7,"category":"شعراء جاهليون"},
    {"id":"96667cda-2266-4424-bb7f-f2513ef2ff29","question":"بماذا وصف لبيد قومه؟","options":["بالجبن","بالحكمة والأمانة وحسن الجوار والإحسان للأرامل","بالضعف","بالفقر"],"correct_answer":1,"difficulty":7,"category":"شعراء جاهليون"},
    {"id":"4b1eaa4c-d34c-4aab-aea6-ed25a5cfc93e","question":"بماذا شبه لبيد قومه في حسن جوارهم؟","options":["بالليل","بفصل الربيع","بالبحر","بالجبل"],"correct_answer":1,"difficulty":7,"category":"شعراء جاهليون"},
    {"id":"896e3992-1a12-4e56-a535-5d5b921dc300","question":"كم عدد المعلقات حسب أحد الأقوال؟","options":["خمسة","سبعة","عشرة","اثنا عشر"],"correct_answer":1,"difficulty":7,"category":"الشعر الجاهلي"},
    {"id":"eedba896-3abd-43b9-83c1-87130e5285e8","question":"لماذا سميت المعلقات بهذا الاسم؟","options":["لأنها طويلة","تشبيهًا لها بعقود الدر","لأنها صعبة الحفظ","لأنها قديمة"],"correct_answer":1,"difficulty":7,"category":"الشعر الجاهلي"},
    {"id":"ea0674e0-58cb-45b8-9b7f-91cdefee6710","question":"ما القيمة الأدبية للمعلقات؟","options":["أنها طويلة","أنها تصور البيئة الجاهلية أوضح وأشمل تصوير","أنها باللغة العربية","أنها قديمة"],"correct_answer":1,"difficulty":7,"category":"الشعر الجاهلي"},
    {"id":"26fbfc36-0e16-45f0-b47a-ce19e84f27c6","question":"ما معنى 'لَحْد'؟","options":["الباب","القبر","السور","البئر"],"correct_answer":1,"difficulty":7,"category":"مفردات"},
    {"id":"ed7347dd-e169-4eab-82af-1d4b9eff3c2d","question":"ما معنى 'الأضداد'؟","options":["جمع صديق","جمع ضد وهو عكس الشيء","جمع ضيف","جمع ضوء"],"correct_answer":1,"difficulty":7,"category":"مفردات"},
    {"id":"1280fd9a-1101-43f0-a5d4-cda2cbfd089d","question":"ما تعريف الأدب لغةً؟","options":["الكتابة فقط","دعوة الناس إلى مأدبة وتهذيب النفس","القراءة فقط","الكلام الطويل"],"correct_answer":1,"difficulty":8,"category":"تعريفات أدبية"},
    {"id":"1ffeeb33-b401-4039-b1f2-1cef14bb6c3a","question":"ما تعريف الأدب اصطلاحًا؟","options":["الكلام العادي","الكلام البليغ الصادر عن العاطفة المؤثر في النفوس","النثر فقط","الشعر فقط"],"correct_answer":1,"difficulty":8,"category":"تعريفات أدبية"},
    {"id":"9f920b46-3bea-433b-b2b6-505e0f157343","question":"كم فنًا رئيسيًا للأدب؟","options":["واحد","اثنان: الشعر والنثر","ثلاثة","أربعة"],"correct_answer":1,"difficulty":8,"category":"تعريفات أدبية"},
    {"id":"0acbbb8b-5559-447c-972d-9e88076198e2","question":"ما هو الشعر الغنائي؟","options":["شعر الحروب","الذي يعبر عن انفعالات قائله الشخصية","شعر المسرح","شعر القصص"],"correct_answer":1,"difficulty":8,"category":"أنواع الشعر"},
    {"id":"67b04d00-2de0-463a-8d5c-13b0d0df4f14","question":"ما هو الشعر القصصي؟","options":["شعر الحب","الذي يروي سيرًا وبطولات","شعر المدح","شعر الرثاء"],"correct_answer":1,"difficulty":8,"category":"أنواع الشعر"},
    {"id":"2ddd9c46-7eff-43ec-9957-59cc699d8a6c","question":"ما أركان الأدب؟","options":["الشعر والنثر","العاطفة والأفكار والأسلوب والخيال","الكتابة والقراءة","اللغة فقط"],"correct_answer":1,"difficulty":8,"category":"تعريفات أدبية"},
    {"id":"8b8d08d0-287c-4119-9611-2175951671ee","question":"ما معنى 'هَوان'؟","options":["سعادة وفرح","قوة وشجاعة","إهانة ومذلة","كرم وسخاء"],"correct_answer":2,"difficulty":8,"category":"مفردات"},
    {"id":"8251ebc3-d178-4b17-8886-91080b8ea63d","question":"ما تعريف العصر الجاهلي؟","options":["بعد الإسلام","الفترة التي سبقت بعثة النبي بـ 150 عامًا","العصر الحديث","العصر العباسي"],"correct_answer":1,"difficulty":9,"category":"العصور الأدبية"},
    {"id":"5644d8b2-32c9-4017-bfa5-1a4e0e5d8b85","question":"لماذا سمي العصر الجاهلي بهذا الاسم حسب القول الصحيح؟","options":["للجهل ضد العلم","لتسمية القرآن الكريم في آية الجاهلية الأولى","للطيش","للضعف"],"correct_answer":1,"difficulty":9,"category":"العصور الأدبية"},
    {"id":"0a097a3d-29e1-40ca-98db-1f094e175749","question":"من كان يسكن في الحواضر والقرى؟","options":["أهل الوبر","أهل المدر","البدو فقط","الرعاة"],"correct_answer":1,"difficulty":9,"category":"الحياة الاجتماعية"},
    {"id":"20733700-dc3d-40c2-ab16-47b48922a7ec","question":"من كان يعيش في الصحراء على ألبان الماشية ولحومها؟","options":["أهل المدر","أهل الوبر","التجار","الحكام"],"correct_answer":1,"difficulty":9,"category":"الحياة الاجتماعية"},
    {"id":"3bfd33e2-a336-4112-840e-78c2defcb26c","question":"ما هي الأسواق الأدبية المشهورة في العصر الجاهلي؟","options":["سوق الحرير","سوق عكاظ ومجنة وذي المجاز","سوق العطور","سوق الذهب"],"correct_answer":1,"difficulty":9,"category":"الحياة الثقافية"},
    {"id":"bf106011-d106-4853-95e4-b4f36aa3bb6a","question":"ما فائدة الأسواق الأدبية في العصر الجاهلي؟","options":["البيع والشراء فقط","التجارة والتحكيم والمفاخرة بالشعر","الترفيه فقط","السفر"],"correct_answer":1,"difficulty":9,"category":"الحياة الثقافية"},
    {"id":"7de72e8d-4372-4a2e-bfd3-ae9f4a6ff89c","question":"ماذا كانت تفعل القبيلة عندما ينبغ لها شاعر؟","options":["تطرده","تأتي القبائل فتهنئها وتصنع الأطعمة","تتجاهله","تحاربه"],"correct_answer":1,"difficulty":10,"category":"مكانة الشعر"},
    {"id":"95f2edd4-3da1-4913-8f17-c52f3f871dd0","question":"ما هو الشعر الانفرادي البدوي؟","options":["شعر القبيلة","الذي يتكلم فيه الشاعر عن تجاربه الشخصية","شعر المدح","شعر البلاط"],"correct_answer":1,"difficulty":10,"category":"أنواع الشعر"},
    {"id":"08170173-07f5-4bb6-8ca9-f9fa2aefb292","question":"ما هو شعر البلاط؟","options":["شعر الحب","الذي يمدح فيه الشعراء الحكام والخلفاء","شعر الرثاء","شعر الهجاء"],"correct_answer":1,"difficulty":10,"category":"أنواع الشعر"},
    {"id":"7f443df3-8a21-45a4-bd5b-02f49537368e","question":"تعريف الخطبة؟","options":["الكتابة","أن يلقي أحد كلمة على ملأ من الناس","القراءة","الشعر"],"correct_answer":1,"difficulty":10,"category":"النثر الجاهلي"},
    {"id":"43fdff0a-0926-41fa-aead-dbb9af4a64f0","question":"من خطباء العصر الجاهلي؟","options":["امرؤ القيس","عتبة بن ربيعة وسعد بن الربيع","طرفة بن العبد","عنترة بن شداد"],"correct_answer":1,"difficulty":10,"category":"النثر الجاهلي"},
    {"id":"431978a0-e1ba-496a-851d-9d82b95215c0","question":"من خصائص الخطبة الجاهلية؟","options":["الطول","قصر الخطبة والوصول للموضوع مباشرة","التعقيد","الغموض"],"correct_answer":1,"difficulty":10,"category":"النثر الجاهلي"},
    {"id":"9c20d10c-93b7-4378-a630-d94e06235a18","question":"تعريف القصص في العصر الجاهلي؟","options":["الشعر","فن نثري يعتمد على سرد الأحداث","الخطابة","الأمثال"],"correct_answer":1,"difficulty":11,"category":"النثر الجاهلي"},
    {"id":"adb907ca-d62b-4949-8110-d15f425ae792","question":"متى دونت القصص الجاهلية؟","options":["في العصر الجاهلي","في العصر العباسي","في العصر الأموي","في العصر الحديث"],"correct_answer":1,"difficulty":11,"category":"النثر الجاهلي"},
    {"id":"ab0d8a3c-e818-4f2e-afe1-58356443672d","question":"من كتاب الأمثال في العصر الجاهلي؟","options":["عنترة","أكثم من صيفي","امرؤ القيس","طرفة"],"correct_answer":1,"difficulty":11,"category":"النثر الجاهلي"},
    {"id":"8ae90502-2e5f-48b9-abd9-5cf6d520e4f5","question":"متى يُضرب مثل 'إياك أعني واسمعي يا جارة'؟","options":["للمدح","عندما تريد إخبار شخص بأمر بالتلميح","للهجاء","للرثاء"],"correct_answer":1,"difficulty":11,"category":"الأمثال"},
    {"id":"cdff27c2-7c33-4990-80ed-be736d9d88d0","question":"متى يُضرب مثل 'لكل جواد كبوة'؟","options":["للضعيف","لكل شخص ناجح يسقط ويتعثر مرة","للفقير","للجبان"],"correct_answer":1,"difficulty":11,"category":"الأمثال"},
    {"id":"6ebe2057-4508-4236-a7f7-d7fe818d29a3","question":"ما معنى مثل 'مقتل رجل بين فكيه'؟","options":["الشجاع","الذي لا يحسن القول فيهلك نفسه","القوي","الحكيم"],"correct_answer":1,"difficulty":11,"category":"الأمثال"},
    {"id":"af9b6b19-dfa9-4551-9978-9fa89a8632f2","question":"ما تعريف عصر صدر الإسلام؟","options":["قبل الإسلام","من بعثة النبي إلى آخر الخلفاء الراشدين","العصر الأموي","العصر العباسي"],"correct_answer":1,"difficulty":12,"category":"العصور الأدبية"},
    {"id":"21ede1e8-7970-4b70-b86f-35f2c5c8e451","question":"كيف أثر الإسلام على العرب في الجانب العقلي؟","options":["قلل من شأن العقل","أعلى من شأن العقل ودعا للتفكر","منع التفكير","لم يؤثر"],"correct_answer":1,"difficulty":12,"category":"أثر الإسلام"},
    {"id":"4c5bad5d-01ef-4d7f-bc6c-13c7fc419645","question":"ما أول آية نزلت من القرآن؟","options":["الفاتحة","اقرأ باسم ربك الذي خلق","قل هو الله أحد","الحمد لله"],"correct_answer":1,"difficulty":12,"category":"أثر الإسلام"},
    {"id":"f41ffeb8-1b93-499b-a452-26bfb50f0731","question":"كيف أثر الإسلام على المرأة؟","options":["ظلمها","نظم حقوقها ورعاها","أهملها","حاربها"],"correct_answer":1,"difficulty":12,"category":"أثر الإسلام"},
    {"id":"8512de61-65ab-4d27-995e-e58c2a47dec8","question":"لماذا كانت معجزة النبي القرآن؟","options":["لأنهم أقوياء","لأن قريش عُرفوا بالفصاحة والبلاغة","لأنهم فقراء","لأنهم كثيرون"],"correct_answer":1,"difficulty":12,"category":"أثر الإسلام"},
    {"id":"a1631fa6-babc-46e3-b8fb-e26284fdb8ee","question":"كيف حفظ القرآن اللغة العربية؟","options":["بالكتابة فقط","بقوله تعالى: إنا نحن نزلنا الذكر وإنا له لحافظون","بالشعر","بالخطابة"],"correct_answer":1,"difficulty":12,"category":"أثر الإسلام"},
    {"id":"ecd8f604-7f8f-4f52-acb9-a688e1653e96","question":"لماذا ركد الشعر ونشط النثر في صدر الإسلام؟","options":["لصعوبة الشعر","لانشغال المسلمين بنشر الدين والحاجة للخطب والرسائل","لقلة الشعراء","لضعف اللغة"],"correct_answer":1,"difficulty":13,"category":"صدر الإسلام"},
    {"id":"2311de30-6ea8-4ffe-a3ea-8a237bffcff6","question":"من عوامل ازدهار الخطابة في صدر الإسلام؟","options":["قلة الشعر","أصبحت جزءًا من شعائر الدين","سهولتها","قصرها"],"correct_answer":1,"difficulty":13,"category":"النثر الإسلامي"},
    {"id":"cc3694a5-4f31-479f-8aa2-4f25c06b960f","question":"ما مناسبة خطبة الرسول بعد معركة حنين؟","options":["قبل المعركة","عندما تأثر الأنصار لعدم إعطائهم من الغنائم","بعد فتح مكة","في الحج"],"correct_answer":1,"difficulty":13,"category":"الخطب الإسلامية"},
    {"id":"ac43dfe4-24ad-4809-a755-a51e0135299b","question":"ماذا يدل رد الأنصار 'بلا لله ورسوله المن والفضل'؟","options":["الغضب","حسن الأدب في التعامل مع الرسول","الحزن","الرفض"],"correct_answer":1,"difficulty":13,"category":"الخطب الإسلامية"},
    {"id":"65b39abd-b1bd-4bc9-82e5-92c946a23d01","question":"لماذا نهى أبو بكر عن قتل الطفل والمرأة والعجوز؟","options":["للرحمة فقط","لأنهم لا يستطيعون الدفاع عن أنفسهم","لضعفهم","للخوف"],"correct_answer":1,"difficulty":13,"category":"الخطب الإسلامية"},
    {"id":"a1b8d73c-acbc-4560-bb7a-96e814559859","question":"لماذا نهى أبو بكر عن التعدي على من يتعبدون بالصوامع؟","options":["للخوف","لأن الإسلام كفل حرية الدين","للضعف","للمصلحة"],"correct_answer":1,"difficulty":13,"category":"الخطب الإسلامية"},
    {"id":"09cc468e-d1d8-44d8-8df7-c42e62b96700","question":"من هو حسان بن ثابت؟","options":["شاعر جاهلي","شاعر الرسول ومدافع عن الإسلام","خطيب","فارس"],"correct_answer":1,"difficulty":14,"category":"شعراء صدر الإسلام"},
    {"id":"92abf929-ca41-4d9d-83f1-99bc41f88043","question":"متى أسلم حسان بن ثابت؟","options":["قبل الهجرة","بعد الهجرة","في مكة","في الطائف"],"correct_answer":1,"difficulty":14,"category":"شعراء صدر الإسلام"},
    {"id":"4ad15d6e-a8e3-4771-8ae0-a442fd992aed","question":"ما مناسبة قصيدة حسان بن ثابت في مدح الرسول؟","options":["فتح مكة","مدح الرسول وهجاء المشركين","غزوة بدر","الهجرة"],"correct_answer":1,"difficulty":14,"category":"شعراء صدر الإسلام"},
    {"id":"9dfa6c03-372a-4a2e-8ad3-3f0a43f6a33c","question":"بم شبه حسان سيوف المسلمين؟","options":["بالنار","بالشخص المتعطش للماء","بالجبل","بالبحر"],"correct_answer":1,"difficulty":14,"category":"الأساليب البلاغية"},
    {"id":"f57a7209-3512-44b8-b8d6-aafa110fc4a7","question":"ما مناسبة قصيدة كعب بن زهير؟","options":["المدح فقط","مدح الرسول والاعتذار منه","الهجاء","الفخر"],"correct_answer":1,"difficulty":14,"category":"شعراء صدر الإسلام"},
    {"id":"08833c33-c93f-4b62-b110-29a42a7650d4","question":"بم شبه كعب بن زهير الرسول؟","options":["بالقمر","بالنور الذي يهتدى به والسيف الهندي","بالبحر","بالجبل"],"correct_answer":1,"difficulty":14,"category":"الأساليب البلاغية"},
    {"id":"2c6d55a5-a417-40ce-9f10-2d637180efc3","question":"ما الفترة الزمنية للعصر الأموي؟","options":["قبل الإسلام","من استشهاد علي إلى إعلان معاوية خليفة","العصر العباسي","العصر الحديث"],"correct_answer":1,"difficulty":15,"category":"العصور الأدبية"},
    {"id":"938157e4-79b6-4514-800c-120a2e5f0d60","question":"ما البيئات التي ازدهر فيها الشعر الأموي؟","options":["مكة فقط","الحجاز ونجد والشام والعراق","المدينة فقط","البصرة فقط"],"correct_answer":1,"difficulty":15,"category":"العصر الأموي"},
    {"id":"073029ac-7f47-41cf-8632-40798003b874","question":"ما تعريف النقيضة الشعرية؟","options":["قصيدة مدح","قصيدة يرد بها شاعر على خصمه","قصيدة رثاء","قصيدة غزل"],"correct_answer":1,"difficulty":15,"category":"العصر الأموي"},
    {"id":"27da67ba-b5cc-472d-92e7-ef52624d0631","question":"من شعراء النقائض في العصر الأموي؟","options":["امرؤ القيس","جرير والأخطل والفرزدق","عنترة","طرفة"],"correct_answer":1,"difficulty":15,"category":"العصر الأموي"},
    {"id":"f120c2aa-60e5-44f7-a67a-ec9e5f180ea5","question":"لماذا سمي الغزل العذري بهذا الاسم؟","options":["للجمال","لأنه غزل نقي ونسبة لبني عذرة","للحب","للشعر"],"correct_answer":1,"difficulty":15,"category":"العصر الأموي"},
    {"id":"fd0a30ef-60c1-4ce7-b4b0-ea29668f822a","question":"من سمات الغزل العذري؟","options":["الصراحة","الوحدة الموضوعية وصدق العاطفة","الطول","التعقيد"],"correct_answer":1,"difficulty":15,"category":"العصر الأموي"},
]

# Routes
@api_router.get("/")
async def root():
    return {"message": "من سيربح المليون API"}

@api_router.get("/questions", response_model=List[Question])
async def get_questions():
    questions = await db.questions.find({}, {"_id": 0}).to_list(1000)
    if not questions:
        return QUESTIONS
    return questions

@api_router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard():
    entries = await db.leaderboard.find({}, {"_id": 0}).sort("final_score", -1).to_list(50)
    return entries

@api_router.post("/leaderboard", response_model=LeaderboardEntry)
async def save_score(entry: LeaderboardCreate):
    entry_obj = LeaderboardEntry(**entry.dict())
    await db.leaderboard.insert_one(entry_obj.dict())
    return entry_obj

# Seed questions on startup
@app.on_event("startup")
async def seed_questions():
    count = await db.questions.count_documents({})
    if count == 0:
        await db.questions.insert_many([q.copy() for q in QUESTIONS])
        logger.info(f"Seeded {len(QUESTIONS)} questions")
    else:
        logger.info(f"Questions already seeded: {count}")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
