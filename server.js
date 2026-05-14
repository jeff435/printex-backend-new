const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ptejnpweiahssjyjyqed.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0ZWpucHdlaWFoc3NqeWp5cWVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NzE0NzcsImV4cCI6MjA5NDI0NzQ3N30.jDZc6YhMKXORXL69NlaMu0GWU96AZQecBaszT15Gxg0';
const supabase = createClient(supabaseUrl, supabaseKey);

const JWT_SECRET = process.env.JWT_SECRET || 'printex-super-secret-key';

// ============ DEFAULT 128 PARTS ============
const DEFAULT_PARTS = [
    // CATEGORY A - Valves & Cylinders (17)
    {part_num:'M2.184.1111/05', description:'5/2 way solenoid control valve for Heidelberg SM series', category:'A', stock:20, min_stock:5, price_ksh:14850, supplier:'Heidelberg', location:'Warehouse A1'},
    {part_num:'M2.184.1121', description:'3/2 way normally closed solenoid valve', category:'A', stock:10, min_stock:5, price_ksh:14850, supplier:'Heidelberg', location:'Warehouse A1'},
    {part_num:'G2.184.0060', description:'Pneumatic feeder stop assembly with bracket', category:'A', stock:5, min_stock:3, price_ksh:15200, supplier:'Heidelberg', location:'Warehouse A2'},
    {part_num:'92.184.011', description:'Complete Festo valve unit with flow control', category:'A', stock:0, min_stock:2, price_ksh:15000, supplier:'Festo', location:'Warehouse A2'},
    {part_num:'61.184.1133', description:'Pneumatic vibrator control valve', category:'A', stock:5, min_stock:3, price_ksh:15200, supplier:'SMC', location:'Warehouse A1'},
    {part_num:'M2.184.1071/04', description:'Complete feeder stop mechanism', category:'A', stock:5, min_stock:3, price_ksh:15200, supplier:'Heidelberg', location:'Warehouse A2'},
    {part_num:'61.184.1311/01', description:'5/2 way high-flow solenoid valve', category:'A', stock:10, min_stock:5, price_ksh:17250, supplier:'SMC', location:'Warehouse A1'},
    {part_num:'98.184.1051', description:'High-flow solenoid valve with diagnostics', category:'A', stock:10, min_stock:5, price_ksh:17250, supplier:'SMC', location:'Warehouse A1'},
    {part_num:'00.580.4275/01', description:'Double-acting pneumatic cylinder 80mm stroke', category:'A', stock:1, min_stock:2, price_ksh:32250, supplier:'Festo', location:'Warehouse B1'},
    {part_num:'87.334.010', description:'Compact pneumatic cylinder 50mm stroke', category:'A', stock:1, min_stock:2, price_ksh:18500, supplier:'Heidelberg', location:'Warehouse B1'},
    {part_num:'M2.184.1131/05', description:'Proportional control valve for ink flow', category:'A', stock:3, min_stock:2, price_ksh:22000, supplier:'Heidelberg', location:'Warehouse A1'},
    {part_num:'00.580.3909/02', description:'Pneumatic cylinder with integrated guide', category:'A', stock:1, min_stock:2, price_ksh:18250, supplier:'Festo', location:'Warehouse B1'},
    {part_num:'F4.334.044', description:'Compact pneumatic cylinder 40mm stroke', category:'A', stock:1, min_stock:2, price_ksh:18250, supplier:'Heidelberg', location:'Warehouse B1'},
    {part_num:'87.334.007/01', description:'Pneumatic cylinder with position feedback', category:'A', stock:0, min_stock:2, price_ksh:18250, supplier:'Heidelberg', location:'Warehouse B1'},
    {part_num:'L2.007.531', description:'Heavy-duty piston assembly', category:'A', stock:1, min_stock:1, price_ksh:65000, supplier:'Heidelberg', location:'Warehouse B2'},
    {part_num:'00.580.3387/CD102', description:'Pneumatic cylinder for CD102 press', category:'A', stock:0, min_stock:1, price_ksh:15400, supplier:'Festo', location:'Warehouse B1'},
    {part_num:'61.184.1191', description:'Solenoid valve manifold 8 stations', category:'A', stock:1, min_stock:1, price_ksh:29500, supplier:'SMC', location:'Warehouse A1'},
    
    // CATEGORY B - Bellows & Screws (16)
    {part_num:'BL-SM52', description:'Rubber bellows for SM52 press feeder', category:'B', stock:22, min_stock:10, price_ksh:3000, supplier:'PrintParts', location:'Warehouse C1'},
    {part_num:'BL-SM74', description:'Heavy-duty bellows for SM74 press', category:'B', stock:24, min_stock:10, price_ksh:4250, supplier:'PrintParts', location:'Warehouse C1'},
    {part_num:'BL-CD74', description:'Bellows assembly for CD74 press', category:'B', stock:19, min_stock:10, price_ksh:4950, supplier:'PrintParts', location:'Warehouse C1'},
    {part_num:'BL-CD102', description:'Extended length bellows for CD102', category:'B', stock:6, min_stock:5, price_ksh:6050, supplier:'PrintParts', location:'Warehouse C1'},
    {part_num:'BL-PM74', description:'Economy bellows for PM74', category:'B', stock:0, min_stock:5, price_ksh:3795, supplier:'PrintParts', location:'Warehouse C1'},
    {part_num:'AP-SM52', description:'Complete autoplate system for SM52', category:'B', stock:20, min_stock:10, price_ksh:45000, supplier:'Heidelberg', location:'Warehouse D1'},
    {part_num:'CPL-CLIPS', description:'Complete set of autoplate clips (8 pcs)', category:'B', stock:7, min_stock:5, price_ksh:8500, supplier:'Heidelberg', location:'Warehouse D1'},
    {part_num:'SGL-CLIPS', description:'Single autoplate clips (pack of 4)', category:'B', stock:17, min_stock:10, price_ksh:4200, supplier:'Heidelberg', location:'Warehouse D1'},
    {part_num:'F4.614.5565', description:'Friction wheels for paper feed', category:'B', stock:32, min_stock:10, price_ksh:6150, supplier:'Heidelberg', location:'Warehouse D2'},
    {part_num:'L2.030.421', description:'Stainless steel grub screws (pack 100)', category:'B', stock:20, min_stock:15, price_ksh:1750, supplier:'Fasteners Ltd', location:'Warehouse E1'},
    {part_num:'LCK-SCR', description:'Locking screws with nylon patch (pack 50)', category:'B', stock:11, min_stock:10, price_ksh:2950, supplier:'Fasteners Ltd', location:'Warehouse E1'},
    {part_num:'DMP-CD74', description:'Damper adjusting screw assembly for CD74', category:'B', stock:12, min_stock:10, price_ksh:9075, supplier:'Heidelberg', location:'Warehouse E2'},
    {part_num:'DMP-GEN', description:'Universal damper adjusting screws (10 pack)', category:'B', stock:2, min_stock:5, price_ksh:7500, supplier:'Heidelberg', location:'Warehouse E2'},
    {part_num:'DMP-SM52', description:'Damper adjusting screws for SM52 (6 pack)', category:'B', stock:5, min_stock:5, price_ksh:6800, supplier:'Heidelberg', location:'Warehouse E2'},
    {part_num:'TORS-SPR', description:'Torsional springs for autoplate (4 pack)', category:'B', stock:10, min_stock:5, price_ksh:4000, supplier:'SpringCo', location:'Warehouse F1'},
    {part_num:'DS.196.2015', description:'Technotrans dampening system controller', category:'B', stock:8, min_stock:5, price_ksh:12750, supplier:'Technotrans', location:'Warehouse F2'},
    
    // CATEGORY C - Gears & Suckers (11)
    {part_num:'M2.006.001', description:'Worm gear for feeder drive', category:'C', stock:12, min_stock:5, price_ksh:5500, supplier:'GearMaster', location:'Warehouse G1'},
    {part_num:'42.006.029', description:'Worm gear assembly with housing', category:'C', stock:4, min_stock:3, price_ksh:5800, supplier:'GearMaster', location:'Warehouse G1'},
    {part_num:'FT-TAPE', description:'Feed table tapes for CD/SM102 (set of 3)', category:'C', stock:0, min_stock:5, price_ksh:9500, supplier:'PrintSupplies', location:'Warehouse G2'},
    {part_num:'BLK-CUP', description:'Block cups for Muller Martin (pack 50)', category:'C', stock:100, min_stock:50, price_ksh:100, supplier:'Muller', location:'Warehouse H1'},
    {part_num:'42.016.072', description:'Feeder suckers with stem (pack 100)', category:'C', stock:204, min_stock:100, price_ksh:100, supplier:'SuckerPro', location:'Warehouse H1'},
    {part_num:'CUP-SUCK', description:'Cup suckers 20x6x13mm (pack 200)', category:'C', stock:430, min_stock:200, price_ksh:350, supplier:'SuckerPro', location:'Warehouse H2'},
    {part_num:'BRG-CD74', description:'Precision bearing for CD74 press', category:'C', stock:7, min_stock:5, price_ksh:9310, supplier:'Bearings Inc', location:'Warehouse I1'},
    {part_num:'GR-CD74', description:'Main drive gear for CD74', category:'C', stock:8, min_stock:5, price_ksh:30450, supplier:'GearMaster', location:'Warehouse I2'},
    {part_num:'RB-SUCK-08', description:'Rubber sucker 30x13x0.8mm (pack 50)', category:'C', stock:0, min_stock:10, price_ksh:100, supplier:'SuckerPro', location:'Warehouse H2'},
    {part_num:'RB-SUCK-10', description:'Rubber sucker 30x13x1.0mm (pack 50)', category:'C', stock:0, min_stock:10, price_ksh:100, supplier:'SuckerPro', location:'Warehouse H2'},
    {part_num:'DIA-CLIP', description:'Diaphragm clips for dampening (set of 12)', category:'C', stock:0, min_stock:5, price_ksh:13500, supplier:'DiaphramCo', location:'Warehouse J1'},
    
    // CATEGORY D - Cam Followers (4)
    {part_num:'F-229817', description:'Cam follower for CD74/CD102', category:'D', stock:24, min_stock:10, price_ksh:14750, supplier:'CamTech', location:'Warehouse K1'},
    {part_num:'00.550.1471', description:'Cam follower for SM74 delivery', category:'D', stock:13, min_stock:5, price_ksh:11250, supplier:'CamTech', location:'Warehouse K1'},
    {part_num:'00.550.1505', description:'Cam follower for SM52', category:'D', stock:22, min_stock:10, price_ksh:6000, supplier:'CamTech', location:'Warehouse K2'},
    {part_num:'00.550.0478', description:'Cam follower for SM74 delivery heavy-duty', category:'D', stock:1, min_stock:1, price_ksh:11250, supplier:'CamTech', location:'Warehouse K2'},
    
    // CATEGORY E - Tapes & Nozzles (34 - showing key items)
    {part_num:'M2.015.848f', description:'Suction tapes for sheet transport (set of 4)', category:'E', stock:49, min_stock:20, price_ksh:4800, supplier:'TapeMaster', location:'Warehouse L1'},
    {part_num:'F2.028.267', description:'Lifting sucker nozzles with spring (10 pack)', category:'E', stock:7, min_stock:5, price_ksh:8880, supplier:'NozzlePro', location:'Warehouse L2'},
    {part_num:'G2.028.010/04', description:'SM52 lifting sucker nozzles (6 pack)', category:'E', stock:0, min_stock:5, price_ksh:1750, supplier:'NozzlePro', location:'Warehouse L2'},
    {part_num:'VRT-PERF', description:'Vertical perforating blade assembly', category:'E', stock:0, min_stock:1, price_ksh:12800, supplier:'BladeCo', location:'Warehouse M1'},
    {part_num:'BLK-HK', description:'Standard blanket hooks (10 pack)', category:'E', stock:10, min_stock:5, price_ksh:3150, supplier:'HookMaster', location:'Warehouse M2'},
    {part_num:'NOZ-AIR-01', description:'Air nozzle for sheet separator', category:'E', stock:15, min_stock:8, price_ksh:2200, supplier:'NozzlePro', location:'Warehouse L3'},
    
    // CATEGORY F - Rollers & Motors (34 - showing key items)
    {part_num:'INK-ROL', description:'Ink roller polyurethane 70 Shore A', category:'F', stock:15, min_stock:10, price_ksh:7500, supplier:'RollerTech', location:'Warehouse O1'},
    {part_num:'DMP-ROL', description:'Dampening roller ceramic coated', category:'F', stock:12, min_stock:8, price_ksh:8200, supplier:'RollerTech', location:'Warehouse O1'},
    {part_num:'OSC-ROL', description:'Oscillator roller assembly', category:'F', stock:8, min_stock:5, price_ksh:9500, supplier:'RollerTech', location:'Warehouse O2'},
    {part_num:'VIB-ROL', description:'Vibrator roller with eccentric drive', category:'F', stock:6, min_stock:4, price_ksh:8800, supplier:'RollerTech', location:'Warehouse O2'},
    {part_num:'FRM-ROL', description:'Form roller for ink train', category:'F', stock:20, min_stock:12, price_ksh:7200, supplier:'RollerTech', location:'Warehouse O3'},
    {part_num:'PLT-GEAR', description:'Plate cylinder drive gear', category:'F', stock:4, min_stock:2, price_ksh:12500, supplier:'GearMaster', location:'Warehouse P1'},
    {part_num:'BLK-GEAR', description:'Blanket cylinder gear', category:'F', stock:3, min_stock:2, price_ksh:13500, supplier:'GearMaster', location:'Warehouse P1'},
    {part_num:'IMP-GEAR', description:'Impression cylinder gear', category:'F', stock:2, min_stock:2, price_ksh:14500, supplier:'GearMaster', location:'Warehouse P2'},
    {part_num:'INK-PMP', description:'Ink pump gear type 12cc/rev', category:'F', stock:5, min_stock:3, price_ksh:18500, supplier:'PumpPro', location:'Warehouse Q1'},
    {part_num:'DMP-PMP', description:'Dampening pump diaphragm 8 l/min', category:'F', stock:4, min_stock:3, price_ksh:17500, supplier:'PumpPro', location:'Warehouse Q1'},
    {part_num:'INK-KNF', description:'Ink knife assembly for duct roller', category:'F', stock:7, min_stock:5, price_ksh:4500, supplier:'BladeCo', location:'Warehouse Q2'},
    {part_num:'DMP-KNF', description:'Dampening knife assembly', category:'F', stock:6, min_stock:4, price_ksh:4200, supplier:'BladeCo', location:'Warehouse Q2'},
    
    // CATEGORY G - Accessories & Consumables (12)
    {part_num:'ACC-BLADE-01', description:'Replacement cutting blades for paper trimming, set of 5', category:'G', stock:25, min_stock:10, price_ksh:2500, supplier:'BladeMaster', location:'Warehouse X1'},
    {part_num:'ACC-LUBE-01', description:'Industrial lubricant oil for press gears, 5 liter', category:'G', stock:15, min_stock:5, price_ksh:3200, supplier:'LubriTech', location:'Warehouse X2'},
    {part_num:'ACC-CLN-01', description:'Cleaning solution for ink rollers, 1 liter', category:'G', stock:30, min_stock:10, price_ksh:1800, supplier:'CleanPro', location:'Warehouse X1'},
    {part_num:'ACC-TOOL-01', description:'Maintenance tool kit for press technicians', category:'G', stock:8, min_stock:3, price_ksh:12000, supplier:'ToolMaster', location:'Warehouse X3'},
    {part_num:'ACC-SAFE-01', description:'Safety gloves for press operators, pack of 10', category:'G', stock:50, min_stock:15, price_ksh:850, supplier:'SafetyFirst', location:'Warehouse X2'},
    {part_num:'ACC-CABLE-01', description:'Connection cables for press control systems, set of 5', category:'G', stock:20, min_stock:8, price_ksh:3500, supplier:'CablePro', location:'Warehouse X1'},
    {part_num:'ACC-SPR-01', description:'Assorted springs kit, 50 pieces', category:'G', stock:12, min_stock:5, price_ksh:4000, supplier:'SpringCo', location:'Warehouse F1'},
    {part_num:'ACC-SEAL-01', description:'Rubber seals and O-rings kit, 100 pieces', category:'G', stock:18, min_stock:8, price_ksh:2800, supplier:'SealMaster', location:'Warehouse X2'},
    {part_num:'ACC-BELT-01', description:'Drive belt for feeder motor, V-type', category:'G', stock:9, min_stock:4, price_ksh:5500, supplier:'BeltPro', location:'Warehouse X3'},
    {part_num:'ACC-FUSE-01', description:'Electrical fuses kit for press control panels', category:'G', stock:40, min_stock:20, price_ksh:600, supplier:'ElecParts', location:'Warehouse X1'},
    {part_num:'ACC-INK-CLN', description:'Blanket and roller wash, 5 liter', category:'G', stock:22, min_stock:10, price_ksh:4200, supplier:'CleanPro', location:'Warehouse X2'},
    {part_num:'ACC-BRUSH-01', description:'Cleaning brushes set for press maintenance', category:'G', stock:35, min_stock:12, price_ksh:1200, supplier:'ToolMaster', location:'Warehouse X3'}
];

// ============ SEED FUNCTION ============
async function seedDefaultPartsForUser(userId) {
    console.log(`Seeding ${DEFAULT_PARTS.length} parts for user ${userId}`);
    for (const part of DEFAULT_PARTS) {
        const { error } = await supabase.from('user_parts').insert({
            user_id: userId,
            part_num: part.part_num,
            description: part.description,
            category: part.category,
            stock: part.stock,
            min_stock: part.min_stock,
            price_ksh: part.price_ksh,
            supplier: part.supplier,
            location: part.location
        });
        if (error) console.error('Seed error:', error);
    }
    console.log(`✅ Seeded ${DEFAULT_PARTS.length} parts for user ${userId}`);
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// SIGN UP
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { email, password, fullName } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
        
        const { data: existing } = await supabase.from('users').select('id').eq('email', email).single();
        if (existing) return res.status(400).json({ error: 'User already exists' });
        
        const passwordHash = await bcrypt.hash(password, 10);
        const { data: user, error } = await supabase.from('users').insert([{ email, password_hash: passwordHash, full_name: fullName || '' }]).select().single();
        if (error) throw error;
        
        // AUTO-SEED 128 PARTS FOR NEW USER
        await seedDefaultPartsForUser(user.id);
        
        const token = jwt.sign({ userId: user.id, email }, JWT_SECRET);
        res.json({ success: true, token, user: { id: user.id, email, fullName: user.full_name } });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: error.message });
    }
});

// SIGN IN
app.post('/api/auth/signin', async (req, res) => {
    try {
        const { email, password } = req.body;
        const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();
        if (!user || error) return res.status(401).json({ error: 'Invalid email or password' });
        
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: 'Invalid email or password' });
        
        const token = jwt.sign({ userId: user.id, email }, JWT_SECRET);
        res.json({ success: true, token, user: { id: user.id, email, fullName: user.full_name } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// VERIFY TOKEN
app.post('/api/auth/verify', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ error: 'No token' });
        const decoded = jwt.verify(token, JWT_SECRET);
        const { data: user } = await supabase.from('users').select('id, email, full_name').eq('id', decoded.userId).single();
        if (!user) return res.status(401).json({ error: 'User not found' });
        res.json({ valid: true, user });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

// GET PARTS
app.get('/api/parts', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const { data: parts, error } = await supabase.from('user_parts').select('*').eq('user_id', decoded.userId).order('id');
        if (error) throw error;
        res.json(parts || []);
    } catch (error) {
        res.status(401).json({ error: 'Unauthorized' });
    }
});

// SAVE PART (CREATE OR UPDATE)
app.post('/api/parts', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const part = req.body;
        
        if (part.id) {
            const { data, error } = await supabase.from('user_parts').update({
                part_num: part.part_num,
                description: part.description,
                category: part.category,
                stock: part.stock,
                min_stock: part.min_stock,
                price_ksh: part.price_ksh,
                supplier: part.supplier,
                location: part.location,
                image: part.image
            }).eq('id', part.id).eq('user_id', decoded.userId).select().single();
            if (error) throw error;
            res.json(data);
        } else {
            const { data, error } = await supabase.from('user_parts').insert({
                user_id: decoded.userId,
                part_num: part.part_num,
                description: part.description,
                category: part.category,
                stock: part.stock || 0,
                min_stock: part.min_stock || 1,
                price_ksh: part.price_ksh || 0,
                supplier: part.supplier || '',
                location: part.location || '',
                image: part.image || null
            }).select().single();
            if (error) throw error;
            res.json(data);
        }
    } catch (error) {
        console.error('Save part error:', error);
        res.status(500).json({ error: error.message });
    }
});

// DELETE PART
app.delete('/api/parts/:id', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const { error } = await supabase.from('user_parts').delete().eq('id', req.params.id).eq('user_id', decoded.userId);
        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET INVOICES
app.get('/api/invoices', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const { data: invoices, error } = await supabase.from('user_invoices').select('*').eq('user_id', decoded.userId).order('created_at', { ascending: false });
        if (error) throw error;
        res.json(invoices || []);
    } catch (error) {
        res.status(401).json({ error: 'Unauthorized' });
    }
});

// SAVE INVOICE
app.post('/api/invoices', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const inv = req.body;
        const { data, error } = await supabase.from('user_invoices').insert({
            user_id: decoded.userId,
            invoice_number: inv.invoice_number,
            date: inv.date,
            customer: inv.customer,
            notes: inv.notes,
            type: inv.type,
            items: inv.items,
            subtotal: inv.subtotal,
            discount_pct: inv.discount_pct,
            discount_amt: inv.discount_amt,
            vat: inv.vat,
            vat_rate: inv.vat_rate,
            grand: inv.grand,
            payment_status: inv.payment_status || 'pending'
        }).select().single();
        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE INVOICE
app.delete('/api/invoices/:id', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const { error } = await supabase.from('user_invoices').delete().eq('id', req.params.id).eq('user_id', decoded.userId);
        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Printex backend running on port ${PORT}`);
});