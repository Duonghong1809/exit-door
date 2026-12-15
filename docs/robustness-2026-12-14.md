# Exit Door — Robustness checks 2026-12-14 (fixes 1–5)

Phạm vi tính lại độc lập, không gọi API mới:

- Mẫu mở rộng: `snapshot-expanded.json`, generated `2026-12-14T07:08:33.421Z`, **121 token** đã chấm điểm.
- Jupiter: `jupiter-many-retry-2026-12-14.json`, **40 quote** bán danh nghĩa $10,000 sang USDC, 30 ok / 10 fail HTTP 400.
- Code: `jupiter_many.mjs`, `refilter.py`, `score_raw.py`, `summarize.py` (bản expand-2026-12-14).
- Ratio gốc = `market.volume24hUsd / liquidity.exitCapacityUsd`, trong đó exit capacity là tổng phía yếu hơn của cost-to-move 2% qua ticker sạch. Ratio là tín hiệu sàng lọc (flow 24h / stock depth tại một thời điểm), không phải tiền bán thực nhận.
- Gradient = thứ tự shortlist gốc trước loại trừ chi tiết: vị trí 1–50 (n=40 sau loại trừ) vs 51–160 (n=81). Đây không phải top-50 theo volume trong 121 token đã chấm.

## 1) Ratio: observed ticker volume vs market volume; kiểm tra double-count

### 1.1 Phân phối observed/market

`observedVolumeUsd` là tổng `converted_volume.usd` của ticker sạch (không anomaly/stale/cũ >24h) trong `refilter.py:79–83`; `market.volume24hUsd` là `total_volume` headline của CoinGecko.

| Chỉ số observed/market (n=121) | Giá trị |
|---|---:|
| Observed > market | **75/121 (62,0%)** |
| Median | **1,0006** |
| p25 / p75 (numpy linear) | **0,9986 / 1,0096** |
| Mean | 1,1546 |
| Min / max | 0,0803 (AGENC) / 17,5385 (WIF) |
| Trong khoảng 0,9–1,1 | 106/121 |
| >1,1 | 11/121 |
| >2 | 2/121 (TRUMP 2,7289; WIF 17,5385) |
| <0,5 | 2/121 (AGENC 0,0803; ETCHY 0,2792) |
| Tổng observed / tổng market | $1.045.598.194 / $657.262.611 (**+59,1%**) |

Diễn giải double-count: con số 75/121 **không** cho thấy cộng trùng hệ thống ở token điển hình — median chỉ vượt 0,06% và 106/121 nằm trong ±10%, phù hợp lệch thời điểm cập nhật/phạm vi ticker giữa hai trường CoinGecko. Phần vượt tổng gần như toàn bộ nằm ở đuôi: sàn **CoinUp.io** (`trust_score=null`, không bị gắn `is_anomaly`) đóng $383.314.535 observed volume ở 24 token, riêng WIF $277.915.078 (94,3% observed của WIF; market volume chỉ $16.804.763) và TRUMP $102.796.253 (62,9%; market $59.909.159). Tức observed thô cộng cả volume mà headline `total_volume` dường như không tính; dùng observed thô thay market sẽ nhập nhiễu wash/untrusted volume vào tử số.

Kiểm chứng: loại riêng CoinUp khỏi observed thì tổng còn $662.283.659 (+0,76% so với market), median observed/market 1,0002, max 1,3188 (FLUID). Chặn bảo thủ `min(observed, market)` cho kết quả gần như trùng headline gốc (bảng dưới).

Phía mẫu số vẫn có rủi ro cộng trùng không lượng hóa được từ snapshot: exit capacity cộng `min(cost_to_move_up, cost_to_move_down)` qua mọi ticker sạch (`refilter.py:87–89`), nên cùng một pool/thanh khoản xuất hiện qua nhiều cặp, nhiều giao diện DEX/aggregator có thể bị đếm hơn một lần; snapshot không lưu pool ID để khử trùng. 43/121 token có ticker sạch trùng khóa venue/base/target (thường là pool DEX khác nhau, không tự nó là bằng chứng trùng). Nếu depth bị cộng trùng, ratio bị **kéo xuống**, nên tỉ lệ >10x là bảo thủ theo chiều này. Ticker depth lớn nhất chiếm median 33,2% exit capacity của token; 37/121 token có một ticker >50% depth.

### 1.2 Headline tính lại theo từng định nghĩa volume

| Định nghĩa volume | Tổng volume | Median ratio | p25 / p75 (numpy) | >10x | >5x | Max ratio |
|---|---:|---:|---:|---:|---:|---:|
| **Market (headline gốc)** | $657.262.611 | **12,2483x** | 4,0187 / 31,7766 | **64/121 (52,9%)** | 81/121 (66,9%) | 4.366,81x (ETCHY) |
| Observed ticker thô | $1.045.598.194 | 14,1156x | 4,1010 / 32,5283 | 67/121 (55,4%) | 82/121 (67,8%) | 1.219,29x (ETCHY) |
| Observed loại CoinUp | $662.283.659 | 12,6283x | 4,0124 / 31,3688 | 65/121 (53,7%) | 81/121 (66,9%) | — |
| `min(observed, market)` | $650.938.846 | 12,2483x | 4,0175 / 31,3688 | 64/121 (52,9%) | 81/121 (66,9%) | — |

Bucket ratio: market `<1 / 1–3 / 3–5 / 5–10 / 10–20 / >20` = 2 / 20 / 18 / 17 / 17 / 47; observed thô = 2 / 18 / 19 / 15 / 19 / 48. Spearman giữa ratio-market và ratio-observed = **+0,9765**; Pearson log10–log10 = +0,9705. Ba token chỉ vượt 10x khi dùng observed thô là TRUMP (5,54x → 15,13x), WIF (4,10x → 71,94x), PORTAL (8,65x → 10,87x); không token nào mất mốc >10x theo chiều ngược lại. Ở mốc >5x chỉ WIF đổi trạng thái. Ngược lại AGENC (982,13x → 78,84x) và ETCHY (4.366,81x → 1.219,29x) cho thấy tử số toàn thị trường có thể lớn hơn hẳn phạm vi ticker quan sát được (ticker chính bị gắn anomaly và bị loại khỏi depth/observed) — ratio của hai token này nên gắn cờ phạm vi, dù cả hai vẫn >10x ở mọi định nghĩa. Nhóm "narrow exit" (exit <1% volume và <0,5% market cap) đi từ 8 token (market) xuống 6 token (observed): AGENC và ZBCN rời nhóm (ZBCN 100,42x → 99,85x).

### 1.3 Gradient tính lại

| Nhóm shortlist | Volume | n | Median ratio | >10x | >5x |
|---|---|---:|---:|---:|---:|
| Vị trí 1–50 | Market | 40 | 6,1917x | 13 (32,5%) | 23 (57,5%) |
| Vị trí 1–50 | Observed thô | 40 | 7,1709x | 16 (40,0%) | 24 (60,0%) |
| Vị trí 1–50 | Observed loại CoinUp | 40 | 6,1620x | 14 (35,0%) | 23 (57,5%) |
| Vị trí 51–160 | Market | 81 | 14,2485x | 51 (63,0%) | 58 (71,6%) |
| Vị trí 51–160 | Observed thô | 81 | 15,5288x | 51 (63,0%) | 58 (71,6%) |
| Vị trí 51–160 | Observed loại CoinUp | 81 | 15,5288x | 51 (63,0%) | 58 (71,6%) |

Bucket volume $1–3m (nhóm tệ nhất theo headline) không đổi khi dùng observed: vẫn 41/59 (69,5%) >10x, median 16,53x → 16,52x. Bucket $10–30m nhảy 4/7 → 6/7 và >$30m 1/3 → 2/3 chỉ vì TRUMP/WIF/CoinUp.

**Kết luận mục 1:** Kết luận chính đứng vững và hơi mạnh lên dưới observed thô (64 → 67 token >10x; median 12,25x → 14,12x; gradient long-tail giữ nguyên hướng, median nhóm 51–160 vẫn ~2,2 lần nhóm 1–50). Nhưng observed thô **không sạch hơn** market volume: phần tăng tập trung ở CoinUp không có trust score. Giữ headline theo market volume, công bố sensitivity observed (67/121, 55,4%, median 14,12x) và bản loại CoinUp (65/121, 53,7%, median 12,63x) như kiểm tra độ bền; gắn cờ AGENC/ETCHY về lệch phạm vi quan sát. Không thay tử số bằng observed thô.

## 2) Jupiter 40 vs mẫu mở rộng 121: tính đồng nhất, FXION, sensitivity

### 2.1 Hai mẫu không đồng nhất — không suy rộng tỉ lệ Jupiter sang 121

- Jupiter 40 = 40 token đã chấm của snapshot buổi sáng 14/12 (`2026-12-14T03:28:45.994Z`, shortlist top-50), quote lúc 07:30 UTC cùng ngày. Cả 40/40 id đều có mặt trong mẫu mở rộng 121 buổi chiều, nhưng mẫu 121 cộng thêm 81 token ở đuôi volume thấp hơn hẳn.
- Phân phối khác rõ: mẫu sáng median ratio 5,34x, 14/40 (35,0%) >10x, median volume $7.845.560, median exit $1.423.329. Mẫu 121 median ratio 12,25x, 64/121 (52,9%) >10x, median volume $2.442.373, median exit $210.004. Phần 81 token chỉ có ở mẫu mở rộng: median ratio 14,22x, 50/81 (61,7%) >10x, median exit $104.357.
- Vì vậy tỉ lệ fail/impact của Jupiter là đặc tính của **nhóm thanh khoản tốt nhất** trong mẫu, không phải ước lượng cho 121 token; nếu quote cả đuôi 81 token, tỉ lệ no-route có khả năng cao hơn — nhưng chưa đo, không được khẳng định số. Cách viết đúng: "trong 40 token top-volume buổi sáng…" và để headline 121 đứng riêng.
- Lưu ý chồng lấp: nhóm vị trí shortlist 1–50 của mẫu mở rộng (n=40) chỉ trùng 38/40 token với mẫu sáng (thêm ZEREBRO, USELESS; META, MPLX rơi xuống vị trí >50 buổi chiều), nên "top-50 subset" của hai snapshot không phải cùng một tập.

### 2.2 FXION và tokenized lọt lưới lọc

FXION = iShares China Large-Cap ETF (Ondo Tokenized), categories gồm `Tokenized Assets`, `Tokenized Exchange-Traded Funds (ETFs)`, `Real World Assets (RWA)`. Bộ lọc loại trừ chỉ khớp chuỗi `tokenized stock` / `tokenized commodity` (`refilter.py:19`), nên tokenized ETF/ETP và vài dạng tokenized khác **lọt qua ở cả hai snapshot** — FXION vẫn nằm trong mẫu 121 (volume $10.795.200, exit $202.360, ratio 53,35x buổi chiều; buổi sáng ratio 8,88x, reserve Solana $0), và Jupiter trả `not tradable`. Đây là lỗi phạm vi loại tài sản, không phải bằng chứng thiếu thanh khoản crypto-native.

Tokenized còn lại trong 121 theo category `Tokenized Assets`: MU (ratio 13,77x), SPYX (2,74x), PREOPAI (1,62x); định nghĩa rộng "category chứa tokenized" cộng thêm TBTC (Tokenized BTC, crypto-backed — khác bản chất RWA).

### 2.3 Sensitivity Jupiter (loại FXION / not-tradable / tokenized)

Fail gốc phân loại theo nguyên văn error: 5 `No routes found` (TNSR, ZAMA, PORTAL, CHZ, WOO) = 12,5% của 40; 4 `not tradable` (RIF, CITY, FXION, ORDI) = 10,0%; 1 route không consume hết amount (GALA) = 2,5%. Tổng fail 10/40 = 25,0%.

| Kịch bản | n quote | Ok | Fail | Fail % | Spearman ratio–impact (ok) | Median impact (ok) | Impact >2% (ok) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gốc | 40 | 30 | 10 | 25,0% | +0,2303 | 1,4327% | 14/30 (46,7%) |
| Loại FXION (= loại tokenized trong mẫu sáng, chỉ có FXION) | 39 | 30 | 9 | 23,1% | +0,2303 | 1,4327% | 14/30 |
| Loại cả 4 not-tradable | 36 | 30 | 6 | 16,7% | +0,2303 | 1,4327% | 14/30 |

Vì mọi token bị loại đều là fail, thống kê trên 30 quote ok **không đổi một số nào**: Spearman +0,2303, median impact 1,4327%, bucket median `<2 / 2–5 / 5–10 / 10–50 / >50` = 2,4843% / 0,6996% / 17,0263% / 2,2717% / 1,8710% (bucket 5–10 giảm n 9 → 8 khi loại FXION, median giữ nguyên). Chỉ tỉ lệ fail là nhạy với định nghĩa mẫu: 25,0% → 23,1% → 16,7%. Headline nên tách 5 no-route + 1 partial (6/40 = 15,0% không route đủ $10k) khỏi 4 not-tradable, thay vì gộp "25% không bán được".

### 2.4 Sensitivity headline 121 khi loại tokenized

| Kịch bản mẫu 121 | n | Median ratio | >10x | >5x | Tổng volume |
|---|---:|---:|---:|---:|---:|
| Gốc | 121 | 12,2483x | 64 (52,9%) | 81 (66,9%) | $657.262.611 |
| Loại FXION | 120 | 11,8505x | 63 (52,5%) | 80 (66,7%) | $646.467.411 |
| Loại 4 `Tokenized Assets` (FXION, MU, SPYX, PREOPAI) | 117 | 12,2483x | 62 (53,0%) | 79 (67,5%) | $642.908.193 |
| Loại rộng 5 (thêm TBTC) | 116 | 12,4951x | 62 (53,4%) | 79 (68,1%) | $639.961.684 |

**Kết luận mục 2:** Headline 121 không phụ thuộc tokenized (52,9% → 53,0% khi loại 4 RWA tokenized; median không đổi 12,25x). Điểm yếu thật là diễn giải Jupiter: mẫu 40 thiên về token lớn/thanh khoản tốt và chứa 1 tokenized ETF not-tradable; tỉ lệ fail phải báo theo nhóm nguyên nhân và không suy rộng sang 121.

## 3) Kiểm tra code chuyển đổi `priceImpactPct` (đọc trực tiếp)

Trong `jupiter_many.mjs` dòng 82–90:

```js
const outUsdc = Number(body.outAmount) / 1e6;
const impactRaw = Number(body.priceImpactPct); // Jupiter returns a fraction (0.014 = 1.4%)
return {
  ...
  shortfallUsd: SIZE - outUsdc, shortfallPct: (SIZE - outUsdc) / SIZE * 100,
  priceImpactPctRaw: body.priceImpactPct, priceImpactFraction: impactRaw,
  priceImpactPercent: impactRaw * 100,
```

Phép chuyển đổi đúng **một lần nhân 100**: Jupiter trả `priceImpactPct` dạng phân số (vd raw `"0.0110913139145982633097001657"` cho META ở lần chạy đầu → `priceImpactPercent = 1.1091`), khớp cặp kiểm chứng ZBCN raw `0.0140273663085768914375306365` → 1,4027% ≈ 1,40% đã công bố. Không có nhân đôi.

Giới hạn tái lập: file retry 40 quote chỉ lưu `priceImpactPercent` đã chuyển đổi, không lưu raw `priceImpactPct`, endpoint hay slippage, và script tạo file retry không nằm trong thư mục — nên với riêng file retry, phép nhân không kiểm chứng được từ code, chỉ kiểm chứng được tính hợp lý của độ lớn: META retry 1,1415% vs lần chạy đầu 1,1091%, FIGHT 6,4839% vs 6,4864% (nếu nhân đôi sẽ là ~114%/~648%). Khuyến nghị: lưu raw response ở lần quote sau; số hiện tại dùng được.

## 4) C98: impact báo cáo vs shortfall thực

Quote C98 (ratio 5,5508x, giá snapshot $0,00724351, route Raydium CLMM + Raydium + BisonFi):

| Đại lượng | Giá trị |
|---|---:|
| `priceImpactPercent` Jupiter trả | **100** (tức raw fraction = 1,0 — giá trị trần/cap) |
| `outUsdc` | $1.237,369987 |
| Shortfall so với $10,000 danh nghĩa | $8.762,630013 = **87,6263%** |
| Chênh impact − shortfall | **+12,3737 điểm phần trăm** |

Impact 100% không có nghĩa mất toàn bộ: người bán vẫn nhận $1.237,37. Đây là giá trị cap/bất thường ở đuôi cực đoan của Jupiter, không phải tỉ lệ mất tiền. Để đối chiếu, BAT impact 65,5367% vs shortfall 65,3866% (lệch +0,1501 đpt) và SOON 36,9519% vs 34,0351% (lệch +2,9169 đpt) khớp nhau tốt; trên 30 quote ok, median (impact − shortfall) = +0,4452 đpt, và C98 là lệch dương lớn nhất. Lưu ý shortfall trộn lệch giá snapshot-vs-live với impact/phí (vd FIGHT impact 6,4839% nhưng shortfall 18,3824%), nên hai đại lượng không buộc bằng nhau — nhưng riêng C98, con số trình bày đúng phải là **out $1.237,37 / shortfall 87,63%**, kèm ghi chú impact Jupiter bị cap ở 100. Không dùng "impact 100%" làm headline mất mát. Spearman/median impact không nhạy với việc cap này vì C98 vẫn là quan sát impact lớn nhất theo thứ hạng; mean impact 10,0485% thì bị kéo bởi đuôi (median 1,4327%) nên không nên báo mean.

## 5) Chuẩn hóa percentile (numpy linear) và Spearman–log

`summarize.py:56–57` dùng `statistics.quantiles(ratios, n=4)` — phương pháp exclusive mặc định của Python — cho p25/p75 ratio = **3,9259 / 32,0493** (đã công bố làm tròn 3,926 / 32,049; README 3,9 / 32,0). Chuẩn hóa sang **numpy percentile, method='linear'** (mặc định numpy, nội suy tuyến tính giữa hai thống kê thứ tự gần nhất):

| Phân phối | p25 cũ (exclusive) | p25 numpy linear | Median | p75 cũ (exclusive) | p75 numpy linear |
|---|---:|---:|---:|---:|---:|
| Ratio 121 token | 3,9259x | **4,0187x** | 12,2483x | 32,0493x | **31,7766x** |
| Venue HHI 121 token | 0,1377 | **0,1383** | 0,2251 | 0,4329 | **0,4254** |
| Jupiter impact, 30 quote ok | — | **0,5690%** | 1,4327% | — | **6,5616%** |

Chênh lệch thuần túy do định nghĩa phân vị ở mẫu hữu hạn, không đổi kết luận; từ nay mọi p25/p75 báo cáo theo numpy linear và ghi rõ phương pháp. Số nên sửa trong README/summary: ratio p25 3,9x → **4,0x**, p75 32,0x → **31,8x**.

Spearman bất biến dưới phép biến đổi đơn điệu tăng: log10/log/ln của ratio dương giữ nguyên thứ hạng (kể cả xử lý ties), nên Spearman(x, ratio) = Spearman(x, log ratio) **chính xác**, không phải xấp xỉ. Kiểm chứng trên dữ liệu: HHI–ratio Spearman = **+0,5458** ở cả ratio, log10 ratio và ln ratio; holder top-10–ratio = **−0,0691** ở cả hai dạng; Jupiter ratio–impact = **+0,2303** ở cả ratio và log10 ratio. Vì vậy nhãn "HHI vs log ratio Spearman +0,55" sai về nhãn nhưng không sai số — sửa thành "Spearman HHI–ratio +0,55". Pearson thì không bất biến (HHI Pearson thô +0,221 vs log-ratio +0,478) nên khi báo Pearson phải ghi rõ dạng biến.

## Tóm tắt quyết định trình bày

1. Giữ headline market-volume 64/121 (52,9%), median 12,25x; thêm sensitivity observed thô 67/121 (55,4%), median 14,12x và observed loại CoinUp 65/121 (53,7%), median 12,63x. Gắn cờ phạm vi AGENC/ETCHY; ghi rõ depth cộng qua ticker có thể cộng trùng nên ratio là sàng lọc.
2. Jupiter báo tách nguyên nhân: 5 no-route (12,5%) + 1 partial (2,5%) + 4 not-tradable (10,0%, gồm FXION tokenized ETF); sensitivity loại FXION 9/39 = 23,1%, loại not-tradable 6/36 = 16,7%; thống kê impact trên 30 ok không đổi. Không suy rộng sang 121 token.
3. Chuyển đổi impact đúng một lần ×100 theo code; file retry thiếu raw nên ghi giới hạn tái lập.
4. C98 trình bày bằng out/shortfall ($1.237,37 / 87,63%), impact 100 là cap của Jupiter.
5. Percentile chuẩn numpy linear: ratio p25/p75 = 4,0187x / 31,7766x; Spearman không đổi dưới log, sửa nhãn HHI.
