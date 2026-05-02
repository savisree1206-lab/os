const canvas = document.getElementById('chartCanvas');
const ctx = canvas.getContext('2d');
const runBtn = document.getElementById('runBtn');
const compareBtn = document.getElementById('compareBtn');
const algoSelect = document.getElementById('algorithm');
const directionGroup = document.getElementById('directionGroup');

// UI state
const inputs = {
    diskSize: document.getElementById('diskSize'),
    headPosition: document.getElementById('headPosition'),
    requests: document.getElementById('requests'),
    direction: document.getElementById('direction')
};

const outputs = {
    totalMovement: document.getElementById('totalMovement'),
    avgMovement: document.getElementById('avgMovement'),
    currentAlgo: document.getElementById('currentAlgo'),
    comparisonBody: document.getElementById('comparisonBody'),
    comparisonCard: document.getElementById('comparisonCard')
};

// Show/hide direction based on algorithm
algoSelect.addEventListener('change', () => {
    const val = algoSelect.value;
    if (['scan', 'cscan', 'look', 'clook'].includes(val)) {
        directionGroup.style.display = 'flex';
    } else {
        directionGroup.style.display = 'none';
    }
});

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let animationFrame;

function drawVisualization(path, diskSize) {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    
    const padding = 40;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;
    const stepY = height / (path.length - 1 || 1);

    let progress = 0;
    const totalSteps = path.length - 1;
    const duration = 1000; // 1 second total
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const percent = Math.min(elapsed / duration, 1);
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw Grid Lines (Vertical)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const x = padding + (width * (i / 10));
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, canvas.height - padding);
            ctx.stroke();
        }

        // Draw Path up to current progress
        const currentStepFloat = percent * totalSteps;
        const currentPointIdx = Math.floor(currentStepFloat);
        const subPercent = currentStepFloat - currentPointIdx;

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';

        for (let i = 0; i <= currentPointIdx; i++) {
            const x = padding + (path[i] / (diskSize - 1)) * width;
            const y = padding + i * stepY;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        // Draw interpolating segment
        if (currentPointIdx < totalSteps) {
            const x1 = padding + (path[currentPointIdx] / (diskSize - 1)) * width;
            const y1 = padding + currentPointIdx * stepY;
            const x2 = padding + (path[currentPointIdx + 1] / (diskSize - 1)) * width;
            const y2 = padding + (currentPointIdx + 1) * stepY;

            const x = x1 + (x2 - x1) * subPercent;
            const y = y1 + (y2 - y1) * subPercent;
            ctx.lineTo(x, y);
        }

        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw Points visited so far
        for (let i = 0; i <= currentPointIdx + 1 && i < path.length; i++) {
            const x = padding + (path[i] / (diskSize - 1)) * width;
            const y = padding + i * stepY;
            
            // Only draw if we haven't passed the progress
            if (i <= currentPointIdx || (i === currentPointIdx + 1 && subPercent > 0)) {
                ctx.fillStyle = i === 0 ? '#f472b6' : '#818cf8';
                ctx.beginPath();
                ctx.arc(x, y, 5, 0, Math.PI * 2);
                ctx.fill();

                if (i === 0 || i === path.length - 1) {
                    ctx.fillStyle = '#fff';
                    ctx.font = '10px Inter';
                    ctx.fillText(path[i], x - 5, y - 10);
                }
            }
        }

        if (percent < 1) {
            animationFrame = requestAnimationFrame(animate);
        }
    }

    animationFrame = requestAnimationFrame(animate);
}

function getInputs() {
    const diskSize = parseInt(inputs.diskSize.value) || 200;
    const head = parseInt(inputs.headPosition.value) || 0;
    const requestsStr = inputs.requests.value;
    const requests = requestsStr.split(',')
        .map(s => parseInt(s.trim()))
        .filter(n => !isNaN(n) && n >= 0 && n < diskSize);
    const direction = inputs.direction.value;
    
    return { diskSize, head, requests, direction };
}

function runSimulation() {
    const { diskSize, head, requests, direction } = getInputs();
    const algo = algoSelect.value;
    
    document.getElementById('startTrack').innerText = '0';
    document.getElementById('endTrack').innerText = diskSize - 1;

    let result;
    if (algo === 'fcfs') result = DiskAlgorithms.fcfs(head, requests);
    else if (algo === 'sstf') result = DiskAlgorithms.sstf(head, requests);
    else if (algo === 'scan') result = DiskAlgorithms.scan(head, requests, diskSize, direction);
    else if (algo === 'cscan') result = DiskAlgorithms.cscan(head, requests, diskSize, direction);
    else if (algo === 'look') result = DiskAlgorithms.look(head, requests, direction);
    else if (algo === 'clook') result = DiskAlgorithms.clook(head, requests, direction);

    updateStats(result, requests.length, algoSelect.options[algoSelect.selectedIndex].text);
    drawVisualization(result.path, diskSize);
}

function updateStats(result, requestCount, algoName) {
    outputs.totalMovement.innerText = result.movement;
    outputs.avgMovement.innerText = requestCount > 0 ? (result.movement / requestCount).toFixed(2) : 0;
    outputs.currentAlgo.innerText = algoName;
}

function compareAlgorithms() {
    const { diskSize, head, requests, direction } = getInputs();
    const algos = [
        { id: 'fcfs', name: 'FCFS' },
        { id: 'sstf', name: 'SSTF' },
        { id: 'scan', name: 'SCAN' },
        { id: 'cscan', name: 'C-SCAN' },
        { id: 'look', name: 'LOOK' },
        { id: 'clook', name: 'C-LOOK' }
    ];

    outputs.comparisonCard.style.display = 'block';
    outputs.comparisonBody.innerHTML = '';

    const results = algos.map(a => {
        let res;
        if (a.id === 'fcfs') res = DiskAlgorithms.fcfs(head, requests);
        else if (a.id === 'sstf') res = DiskAlgorithms.sstf(head, requests);
        else if (a.id === 'scan') res = DiskAlgorithms.scan(head, requests, diskSize, direction);
        else if (a.id === 'cscan') res = DiskAlgorithms.cscan(head, requests, diskSize, direction);
        else if (a.id === 'look') res = DiskAlgorithms.look(head, requests, direction);
        else if (a.id === 'clook') res = DiskAlgorithms.clook(head, requests, direction);
        
        return { ...a, ...res };
    });

    const minMovement = Math.min(...results.map(r => r.movement));

    results.forEach(res => {
        const avg = requests.length > 0 ? (res.movement / requests.length).toFixed(2) : 0;
        const efficiency = ((minMovement / res.movement) * 100).toFixed(1);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="font-weight: 600;">${res.name}</td>
            <td>${res.movement}</td>
            <td>${avg}</td>
            <td><span class="${res.movement === minMovement ? 'highlight' : ''}">${efficiency}%</span></td>
        `;
        outputs.comparisonBody.appendChild(row);
    });
}

runBtn.addEventListener('click', runSimulation);
compareBtn.addEventListener('click', compareAlgorithms);

// Initial Run
window.onload = () => {
    resizeCanvas();
    runSimulation();
};
