// A project with a study appears in Featured, in this order. The archive uses the same records.
export const owner = 'Usaidprogramz'
export const base = 'https://github.com/' + owner + '/'
const training = 'DecodeLabs-Internship/tree/main/'
const science = folder => 'Data-Science-Projects/tree/main/' + encodeURIComponent(folder)
const stack = 'Python|NumPy|Matplotlib'
function project(id, title, group, tools, summary, alt, path = science(title), study = null) {
  return {id, title, group, tools:tools.split('|'), summary, alt, url:base + path, cover:'assets/gallery/' + id + '.webp', study}
}

export const projects = [
  project('segments', 'Customer Segmentation', 'Data', 'Python|pandas|scikit-learn',
    'Why did my first model put almost every customer into one group? I traced the split to four features that singled out 11 repeat buyers.',
    'Customer figures arranged into turquoise and violet groups', training + 'DecodeLabs_Project_3_Customer_Segmentation', {
      label:'Retail analytics · Simulated', metric:'74% vs 75%', result:'Coupon use across the two spending groups',
      question:'Can order history help a retailer decide which customers should receive a coupon?',
      data:'The DecodeLabs training set contains 1,200 synthetic orders from 1,189 customers. Only 11 customers placed more than one order.',
      approach:'I aggregated 33 features per customer. Standardizing four repeat-purchase features gave those 11 customers disproportionate weight. I excluded those features, scaled the remaining 29, then used PCA and compared K-means solutions with 2 to 10 clusters.',
      finding:'The two groups spent $1,907.70 and $552.59 per order on average. Coupon use differed by just one percentage point. I would test a coupon offer against a control group before recommending a campaign.',
      limits:'The silhouette score favored two groups and the elbow method suggested five. Three PCA components retained about 26% of the variance. The labels describe spending in this sample and cannot establish loyalty or the effect of a discount.',
      labels:['Higher spend','Lower spend'],
      comparisons:[['Customers',441,748,1189,''],['Share %',37.1,62.9,100,'%'],['Coupon use',74,75,100,'%']],
      figure:['clusters',840,720,'Customer groups overlap in the first two PCA dimensions.']
    }),
  project('fitvision','FitVision-AI','AI & ML','Python|OpenCV|MediaPipe',
    'Our webcam prototype uses joint angles to count complete reps and saves workout history locally. Physical camera evaluation is in progress.',
    'A squat with the tracked joints connected by a line','FitVision-AI',{
      label:'Computer vision · In progress',metric:'3 exercises',result:'Curls, push-ups and squats',
      question:'How can a webcam distinguish a complete repetition from a partial movement without uploading video?',
      data:'The desktop app processes live webcam frames locally. Tests use synthetic landmarks, simulated camera calls and a bundled pose model. The dashboard below uses fictional workout history.',
      approach:'Our team uses MediaPipe to locate joints and OpenCV to display feedback. For curls, the same arm must complete each phase. Each exercise uses a sequence of joint positions to decide when to log a completed rep.',
      finding:'The app supports a target count, a pause control and CSV export. Pausing discards a partial movement. Select an exercise to see the sequence that counts as one rep.',
      limits:'Tests cover the counting logic. Real-world accuracy remains unverified. Camera position, lighting and blocked joints can change the estimated angles, and the form score is experimental.',
      sequences:[['Curl','Arm extended','Elbow bent','Same arm extended'],['Push-up','At the top','Lower body','Return to top'],['Squat','Stand upright','Reach target depth','Stand upright']],
      figure:['workout',1150,740,'FitVision workout dashboard with fictional sample data.']
    }),
  project('fraud','Fraud Detection Pipeline','AI & ML','Python|scikit-learn|SMOTE',
    'I compared two classifiers on returns and cancellations. Their weak results raised a more important question about the training labels.',
    'Two payment cards beneath a shield',training + 'DecodeLabs_Project2_Fraud_Detection',{
      label:'Classification · Simulated',metric:'43.4% vs 22.2%',result:'Test recall for proxy labels',
      question:'Can order details identify transactions that will later be returned or cancelled?',
      data:'Of 1,200 synthetic retail orders, 497 were returned or cancelled. Those statuses serve as proxy labels. There are no confirmed fraud cases in this experiment.',
      approach:'I excluded order status, identifiers and features derived from the label. I held back 240 orders, applied SMOTE inside training folds and tuned logistic regression and random forest for recall.',
      finding:'Logistic regression found 43.4% of positive cases in the test set, compared with 22.2% for the random forest. Both ROC-AUC values were below 0.5. Neither model is suitable for flagging transactions.',
      limits:'Returns happen for many reasons. A useful fraud study would require verified outcomes and features available at decision time. Resampling cannot repair a weak target.',
      labels:['Logistic regression','Random forest'],
      comparisons:[['Recall',43.4,22.2,100,'%'],['Precision',37.7,34.4,100,'%'],['F1',0.404,0.270,1,''],['ROC-AUC',0.437,0.442,1,'']],
      figure:['fraud',2400,1440,'Model report with confusion matrices, ROC curves, precision and recall.']
    }),
  project('airline','Airline Route Mix','Data',stack,
    'Airline A led on every route but trailed overall. I compared both carriers on the same schedule to see why the ranking flipped.',
    'Passenger aircraft on a wet runway at night',science('Airline Route Mix'),{
      label:'Statistics · Simulated',metric:'−6.26 → +4.09',result:'Punctuality gap in percentage points',
      question:'Which airline would be more punctual if both flew the same mix of routes?',
      data:'The simulation covers 6,565 flights on three fictional routes over 90 days. An arrival counts as on time when it is less than 15 minutes late.',
      approach:'I compared on-time rates within each route, then weighted those rates using each carrier’s own schedule, the combined traffic mix and equal route shares. I resampled whole days 5,000 times to estimate uncertainty.',
      finding:'The hub has the lowest punctuality. It accounts for 59.35% of A’s flights and 14.51% of B’s. A trails overall by 6.26 points but leads by 4.09 on the combined schedule. This reversal illustrates Simpson’s paradox.',
      limits:'The simulation builds in an advantage for A. These results illustrate the effect of weighting and cannot predict delays for real carriers. A travel team should use its own itinerary as the reference.',
      labels:['Airline A','Airline B'],
      // Airline Route Mix/results/summary.json, rows for carriers A and B.
      routes:['Coastal','Inland','Hub'], flights:[[506,899,2051],[1799,859,451]], onTime:[[478,776,1451],[1633,690,305]],
      figure:['airline',1500,810,'On-time gaps with 95% intervals from 5,000 paired day resamples.']
    }),
  project('parcel','Parcel Locker Placement','Data',stack,'Choosing four lockers by walking distance put 1,408 more simulated orders within a 500 m walk on a 7,000-order test set.','Parcel lockers beside a canal and pedestrian bridge'),
  project('cold','Cold Storage Sensor Drift','Data',stack,'In a simulation, a cumulative sum alarm detected drift in a median of 125 minutes versus 240 for a single-reading alarm.','Temperature probe in a refrigerated warehouse'),
  project('penguins','Penguin Mass Estimates','AI & ML',stack,'Adding species to a regression model cut mean absolute error from 326 to 297 grams across 119 penguins. Only Chinstraps improved.','Penguin beside an icy shoreline'),
  project('network','Network Downtime Audit','Data','Python|SQL|SQLite|Matplotlib','Merging overlapping alerts in SQL kept 37 of 120 simulated sites from being incorrectly flagged below 99.9% uptime.','Network cable connected to a server'),
  project('motor','Motor Fault Validation','AI & ML',stack+'|scikit-learn','Across 50 simulated fleets, balanced accuracy fell from 98.7% on familiar motors to 66.3% on unseen motors.','Electric motor and its signal waveform'),
  project('charging','Depot Charging Peaks','Data',stack,'Hourly averages missed 64 of 67 daily peaks at or above 450 kW in a depot simulation. A calibrated half-hour alert missed three.','Electric car at a charging station'),
  project('digits','Digit Review Classifier','AI & ML','Python|scikit-learn|NumPy|SVG','Reviewing the 45 least confident predictions caught 7 of 10 errors among 450 digits. Random review would catch one on average.','Magnifier over a handwritten digit'),
  project('checkout','Checkout Experiment Audit','Data',stack,'In 100,000 simulated A/B tests, daily checks produced 19.06% false wins. Waiting until day 14 cut the rate to 5.05%.','Shopping cart between two diverging paths'),
  project('repairs','Phone Repair Wait Times','Data',stack,'In simulated repairs with a stable parts mix, accounting for open tickets cut seven-day completion error from 9.655 to 0.525 points.','Cracked phone and precision tools'),
  project('bike','Bike Share Rebalancing','Data',stack,'Allocating 16 bikes by demand gaps served 267 more requests than an even split across eight stations over 90 simulated mornings.','Bicycle beside a row of docking stations'),
  project('retail','Retail Demand Forecasting','Data','Python|Statistics|CSV|SVG','A four-week average predicted orders better before a surge in an 84-day simulation. After the jump, last week’s orders worked better.','Boxes arranged under a rising demand line'),
  project('eda','Advanced EDA & Feature Engineering','Data','Python|pandas|NumPy|EDA','I handled missing values and outliers across 1,200 synthetic retail orders and created seven features for analysis.','Bar chart on a green grid',training+'DecodeLabs_Project_1_Advanced_EDA_Feature_Engineering'),
  project('regression','NumPy Linear Regression','AI & ML','Python|NumPy|Regression','I built feature scaling and gradient descent from scratch. The synthetic test set yielded R² of 0.9861 and mean absolute error of 4.26.','Fitted line through a scatter plot',science('NumPy Linear Regression project')),
  project('parking','Parking Manager','C++','C++|Console','A console app records cars, bikes and buses, applies different parking fees and displays a running total.','An open parking space between cars','my_projects/tree/master/Car%20Praking'),
  project('management','Management Suite','C++','C++|OOP','Three programs share one menu. Select a module to see how each uses objects to manage records.','Books, a graduation cap and a bank','my_projects/blob/master/OOPS_PROJECT/OOPS_PROJECT.cpp'),
  project('portfolio','Personal Portfolio','Web','HTML|CSS|JavaScript','My GitHub Pages site brings together interactive project write-ups, analytics skills and a downloadable CV.','A laptop open on a desk','usaidkhan.github.io'),
  project('giglab','GigLab','Web','React|Vite|JavaScript','A fork of a React starter for a proposed marketplace connecting students with clients.','A briefcase beneath two speech bubbles','GigLab')
]

export const modules = {
  'Student grades':'Enter three marks to calculate a student’s average and letter grade.',
  'Bank accounts':'Create accounts, record deposits and withdrawals, and check balances.',
  'Library':'Add books to the catalog and track which titles are borrowed or returned.'
}

// Use the original integer flight counts and round only at display time.
export function compareRoutes(study, mode) {
  const {flights, onTime} = study
  const sum = numbers => numbers.reduce((a,b) => a+b,0)
  const combined = flights[0].map((n,i)=>n+flights[1][i])
  const weights = flights.map(row => {
    const counts = mode===0 ? row : mode===1 ? combined : [1,1,1]
    return counts.map(n=>n/sum(counts))
  })
  const rates = weights.map((row,k)=>100*sum(row.map((w,i)=>w*onTime[k][i]/flights[k][i])))
  return {weights, rates, gap:rates[0]-rates[1]}
}
