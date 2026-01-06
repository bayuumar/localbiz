// LocationAnalyzer class for calculations
class LocationAnalyzer {
    constructor() {
        this.scores = {
            competition: 0,
            facilities: 0,
            traffic: 0,
            visibility: 0,
            demographics: 0
        };
    }

    // Competition Score (30%)
    calculateCompetition(competitors) {
        let score = 100;

        competitors.forEach(comp => {
            if (comp.type === 'direct') {
                if (comp.distance < 100) score -= 40;
                else if (comp.distance < 300) score -= 25;
                else if (comp.distance < 500) score -= 15;
            }

            if (comp.type === 'indirect' && comp.distance < 200) {
                score -= 10;
            }
        });

        if (competitors.length === 0) score += 20;

        return Math.max(0, Math.min(100, score));
    }

    // Facilities Score (25%)
    calculateFacilities(facilities) {
        let score = 50;

        if (facilities.schools > 0) score += 10;
        if (facilities.mallDistance < 500) score += 15;
        if (facilities.transportDistance < 300) score += 10;
        if (facilities.offices > 2) score += 10;

        if (facilities.hospitalDistance < 200) score -= 5;

        return Math.max(0, Math.min(100, score));
    }

    // Traffic Score (20%)
    calculateTraffic(data) {
        let score = 0;

        const roadScores = {
            'gang_sempit': 30,
            'jalan_lokal': 60,
            'jalan_utama': 80,
            'jalan_protol': 90
        };
        score += roadScores[data.roadType] || 50;

        if (data.roadWidth === '>10m') score += 10;
        else if (data.roadWidth === '5-10m') score += 5;
        else if (data.roadWidth === '<3m') score -= 15;

        if (data.traffic === 'macet') score += 20;
        else if (data.traffic === 'sepi') score -= 20;

        if (data.parking === 'tidak_ada') score -= 15;
        else if (data.parking === 'luas') score += 10;

        return Math.max(0, Math.min(100, score));
    }

    // Visibility Score (15%)
    calculateVisibility(data) {
        let score = 50;

        const visibilityScores = {
            'buruk': 20,
            'cukup': 50,
            'baik': 75,
            'sangat_baik': 90
        };

        score = visibilityScores[data.visibility] || 50;

        if (data.roadType === 'jalan_utama') score += 15;
        if (data.roadType === 'jalan_protol') score += 20;

        return Math.max(0, Math.min(100, score));
    }

    // Demographics Score (10%)
    calculateDemographics(data, businessType) {
        let score = 50;

        const ageMatches = {
            'food_beverage': ['remaja', 'dewasa'],
            'coffee_shop': ['remaja', 'dewasa'],
            'warung': ['anak', 'remaja', 'dewasa', 'lansia'],
            'boutique': ['dewasa'],
            'toko_elektronik': ['dewasa'],
            'jasa_edukasi': ['anak', 'remaja']
        };

        if (ageMatches[businessType]?.includes(data.dominantAge)) {
            score += 30;
        }

        if (data.purchasingPower === 'tinggi') score += 20;
        else if (data.purchasingPower === 'rendah') score -= 10;

        if (data.density === 'pusat_kota') score += 15;
        else if (data.density === 'pedesaan') score -= 10;

        return Math.max(0, Math.min(100, score));
    }

    // Total Score
    calculateTotal(competitors, facilities, traffic, visibility, demographics, businessType) {
        this.scores.competition = this.calculateCompetition(competitors);
        this.scores.facilities = this.calculateFacilities(facilities);
        this.scores.traffic = this.calculateTraffic(traffic);
        this.scores.visibility = this.calculateVisibility(visibility);
        this.scores.demographics = this.calculateDemographics(demographics, businessType);

        const total = (
            this.scores.competition * 0.30 +
            this.scores.facilities * 0.25 +
            this.scores.traffic * 0.20 +
            this.scores.visibility * 0.15 +
            this.scores.demographics * 0.10
        );

        return {
            total: Math.round(total),
            breakdown: this.scores,
            recommendation: this.getRecommendation(total)
        };
    }

    getRecommendation(score) {
        if (score >= 80) return { text: "🏆 LOKASI SANGAT BAIK - Direkomendasikan", level: "high" };
        if (score >= 65) return { text: "✅ LOKASI BAIK - Pertimbangkan dengan matang", level: "high" };
        if (score >= 50) return { text: "⚠️ LOKASI RATA-RATA - Analisis lebih detail", level: "medium" };
        if (score >= 35) return { text: "🚧 LOKASI RISKAN - Butuh strategi khusus", level: "low" };
        return { text: "❌ LOKASI TIDAK DISARANKAN - Risiko tinggi", level: "low" };
    }
}

// Main App Class
class LocaBizApp {
    constructor() {
        this.analyzer = new LocationAnalyzer();
        this.currentStep = 1;
        this.competitors = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
    }

    bindEvents() {
        // Navigation buttons
        document.getElementById('nextBtn').addEventListener('click', () => this.nextStep());
        document.getElementById('prevBtn').addEventListener('click', () => this.prevStep());

        // Add competitor button
        document.getElementById('add-competitor').addEventListener('click', () => this.addCompetitor());

        // Action buttons
        document.getElementById('saveProject').addEventListener('click', () => this.saveProject());
        document.getElementById('exportReport').addEventListener('click', () => this.exportReport());
        document.getElementById('newAnalysis').addEventListener('click', () => this.newAnalysis());
    }

    nextStep() {
        if (this.currentStep < 5) {
            this.currentStep++;
            this.updateUI();
        } else if (this.currentStep === 5) {
            this.calculateResults();
            this.showResults();
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateUI();
        }
    }

    updateUI() {
        // Update progress bar
        const progressPercent = (this.currentStep - 1) / 4 * 100;
        document.getElementById('progressFill').style.width = `${progressPercent}%`;

        // Update step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            if (index + 1 <= this.currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Show current step content
        document.querySelectorAll('.step-content').forEach((content, index) => {
            if (index + 1 === this.currentStep) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });

        // Update navigation buttons
        document.getElementById('prevBtn').disabled = this.currentStep === 1;
        document.getElementById('nextBtn').textContent = this.currentStep === 5 ? 'Calculate' : 'Next';
    }

    addCompetitor() {
        const competitor = {
            name: '',
            type: 'direct',
            distance: 0,
            size: 'sedang'
        };
        this.competitors.push(competitor);
        this.renderCompetitors();
    }

    renderCompetitors() {
        const container = document.getElementById('competitors-list');
        container.innerHTML = '';

        this.competitors.forEach((comp, index) => {
            const item = document.createElement('div');
            item.className = 'competitor-item';
            item.innerHTML = `
                <input type="text" placeholder="Name" value="${comp.name}" data-index="${index}" data-field="name">
                <select data-index="${index}" data-field="type">
                    <option value="direct" ${comp.type === 'direct' ? 'selected' : ''}>Direct</option>
                    <option value="indirect" ${comp.type === 'indirect' ? 'selected' : ''}>Indirect</option>
                    <option value="complementary" ${comp.type === 'complementary' ? 'selected' : ''}>Complementary</option>
                </select>
                <input type="number" placeholder="Distance (m)" value="${comp.distance}" data-index="${index}" data-field="distance">
                <select data-index="${index}" data-field="size">
                    <option value="kecil" ${comp.size === 'kecil' ? 'selected' : ''}>Kecil</option>
                    <option value="sedang" ${comp.size === 'sedang' ? 'selected' : ''}>Sedang</option>
                    <option value="besar" ${comp.size === 'besar' ? 'selected' : ''}>Besar</option>
                </select>
                <button class="remove-btn" data-index="${index}">Remove</button>
            `;
            container.appendChild(item);
        });

        // Bind events for competitor inputs
        container.querySelectorAll('input, select').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                const field = e.target.dataset.field;
                this.competitors[index][field] = e.target.type === 'number' ? parseInt(e.target.value) : e.target.value;
            });
        });

        // Bind remove button
        container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.competitors.splice(index, 1);
                this.renderCompetitors();
            });
        });
    }

    collectFormData() {
        return {
            projectName: document.getElementById('projectName').value,
            businessType: document.getElementById('businessType').value,
            lat: parseFloat(document.getElementById('lat').value) || 0,
            lon: parseFloat(document.getElementById('lon').value) || 0,
            competitors: this.competitors,
            facilities: {
                schools: parseInt(document.getElementById('schools').value) || 0,
                mallDistance: parseInt(document.getElementById('mallDistance').value) || 0,
                hospitalDistance: parseInt(document.getElementById('hospitalDistance').value) || 0,
                transportDistance: parseInt(document.getElementById('transportDistance').value) || 0,
                offices: parseInt(document.getElementById('offices').value) || 0
            },
            location: {
                roadType: document.getElementById('roadType').value,
                roadWidth: document.getElementById('roadWidth').value,
                traffic: document.getElementById('traffic').value,
                busyHours: document.getElementById('busyHours').value,
                parking: document.getElementById('parking').value,
                visibility: document.getElementById('visibility').value
            },
            demographics: {
                dominantAge: document.getElementById('dominantAge').value,
                purchasingPower: document.getElementById('purchasingPower').value,
                density: document.getElementById('density').value
            }
        };
    }

    calculateResults() {
        const data = this.collectFormData();
        const results = this.analyzer.calculateTotal(
            data.competitors,
            data.facilities,
            data.location,
            data.location,
            data.demographics,
            data.businessType
        );
        this.results = { ...data, ...results };
    }

    showResults() {
        document.getElementById('totalScore').textContent = this.results.total;
        document.getElementById('scoreFill').style.width = `${this.results.total}%`;

        const rec = this.results.recommendation;
        const recElement = document.getElementById('recommendation');
        recElement.textContent = rec.text;
        recElement.className = `recommendation ${rec.level}`;

        document.getElementById('competitionScore').textContent = this.results.breakdown.competition;
        document.getElementById('facilitiesScore').textContent = this.results.breakdown.facilities;
        document.getElementById('trafficScore').textContent = this.results.breakdown.traffic;
        document.getElementById('visibilityScore').textContent = this.results.breakdown.visibility;
        document.getElementById('demographicsScore').textContent = this.results.breakdown.demographics;

        document.querySelectorAll('.step-content').forEach(content => content.classList.remove('active'));
        document.getElementById('results').classList.add('active');
        document.querySelector('.navigation').style.display = 'none';
    }

    saveProject() {
        const projects = JSON.parse(localStorage.getItem('locabiz_projects') || '[]');
        projects.push({
            id: Date.now(),
            ...this.results,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('locabiz_projects', JSON.stringify(projects));
        alert('Project saved successfully!');
    }

    exportReport() {
        const report = `
LocaBiz Lite - Location Analysis Report
=======================================

Project: ${this.results.projectName}
Business Type: ${this.results.businessType}
Date: ${new Date().toLocaleDateString()}

TOTAL SCORE: ${this.results.total}/100
RECOMMENDATION: ${this.results.recommendation.text}

SCORE BREAKDOWN:
- Competition: ${this.results.breakdown.competition}/100
- Facilities: ${this.results.breakdown.facilities}/100
- Traffic: ${this.results.breakdown.traffic}/100
- Visibility: ${this.results.breakdown.visibility}/100
- Demographics: ${this.results.breakdown.demographics}/100

COMPETITORS (${this.results.competitors.length}):
${this.results.competitors.map(c => `- ${c.name} (${c.type}, ${c.distance}m, ${c.size})`).join('\n')}

FACILITIES:
- Schools: ${this.results.facilities.schools}
- Mall Distance: ${this.results.facilities.mallDistance}m
- Hospital Distance: ${this.results.facilities.hospitalDistance}m
- Transport Distance: ${this.results.facilities.transportDistance}m
- Offices: ${this.results.facilities.offices}

LOCATION CHARACTERISTICS:
- Road Type: ${this.results.location.roadType}
- Road Width: ${this.results.location.roadWidth}
- Traffic: ${this.results.location.traffic}
- Busy Hours: ${this.results.location.busyHours}
- Parking: ${this.results.location.parking}
- Visibility: ${this.results.location.visibility}

DEMOGRAPHICS:
- Dominant Age: ${this.results.demographics.dominantAge}
- Purchasing Power: ${this.results.demographics.purchasingPower}
- Density: ${this.results.demographics.density}
        `;

        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.results.projectName}_report.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    newAnalysis() {
        this.currentStep = 1;
        this.competitors = [];
        this.results = null;
        document.querySelectorAll('input, select').forEach(input => input.value = '');
        document.querySelector('.navigation').style.display = 'flex';
        this.updateUI();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LocaBizApp();
});
