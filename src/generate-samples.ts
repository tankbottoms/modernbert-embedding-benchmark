import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

const SAMPLES_DIR = "./samples";

// 10 sample texts with 500+ words each, covering different legal/technical topics
const sampleTexts = [
  {
    filename: "contract_law_basics.txt",
    content: `Contract Law Fundamentals and Legal Principles

A contract is a legally binding agreement between two or more parties that creates mutual obligations enforceable by law. The basic elements required for a valid contract include offer, acceptance, consideration, capacity, and legality. Understanding these foundational principles is essential for anyone dealing with contractual agreements in business or personal matters.

An offer is a promise to do or refrain from doing something in exchange for something else. The offer must be clear, definite, and communicated to the offeree. It differs from an invitation to treat, which is merely an invitation to make an offer, such as displaying goods in a store window or advertising products for sale. The offeror retains the power to revoke the offer at any time before acceptance, unless the offer is supported by consideration or made irrevocable by statute.

Acceptance occurs when the offeree agrees to the terms of the offer without any modifications. The acceptance must be communicated to the offeror in the manner specified or implied in the offer. The mirror image rule requires that acceptance must exactly match the terms of the offer. Any variation constitutes a counter-offer, which terminates the original offer. The mailbox rule provides that acceptance is effective upon dispatch when using an authorized means of communication.

Consideration is the value exchanged between parties. It can be money, services, goods, or a promise to do or not do something. Consideration must be sufficient but need not be adequate, meaning the law does not require equal value exchange. Past consideration is generally not valid consideration unless it falls under certain exceptions. Promissory estoppel may enforce promises lacking consideration when the promisee reasonably relied on the promise to their detriment.

Capacity refers to the legal ability of parties to enter into a contract. Minors, mentally incapacitated individuals, and intoxicated persons may lack the capacity to contract. Contracts entered into by these parties may be voidable at their option. Corporations must act through authorized agents, and ultra vires acts may be challenged depending on jurisdiction.

Legality requires that the purpose and performance of the contract must be legal. Contracts for illegal activities are void and unenforceable. Courts will not assist parties in enforcing agreements that violate public policy or statutory law. Contracts in restraint of trade, gambling agreements, and contracts to commit crimes are typically unenforceable.

Breach of contract occurs when a party fails to perform their obligations under the agreement. Remedies for breach include compensatory damages, consequential damages, specific performance, and rescission. The non-breaching party has a duty to mitigate damages by taking reasonable steps to minimize losses. Liquidated damages clauses may specify the amount recoverable for breach if they represent a reasonable estimate of anticipated damages.

Contract interpretation follows certain rules when disputes arise about the meaning of terms. Courts look first at the plain meaning of the language used. If ambiguity exists, courts may consider extrinsic evidence, trade usage, and the course of dealing between parties. Contracts are interpreted against the drafter when ambiguity remains unresolved. The parol evidence rule limits the introduction of prior or contemporaneous agreements that contradict the written contract.`
  },
  {
    filename: "intellectual_property_overview.txt",
    content: `Intellectual Property Rights and Protection Mechanisms

Intellectual property law protects creations of the mind, including inventions, literary and artistic works, designs, symbols, names, and images used in commerce. The four main types of intellectual property are patents, trademarks, copyrights, and trade secrets. Each provides different protections and has distinct requirements for obtaining and maintaining rights.

Patents grant inventors exclusive rights to make, use, and sell their inventions for a limited period, typically twenty years from the filing date. To obtain a patent, an invention must be novel, non-obvious, and useful. The patent application must fully disclose the invention so that others skilled in the art can reproduce it after the patent expires. Patent prosecution involves examination by the patent office to verify these requirements are met. Design patents protect ornamental features and last fifteen years, while utility patents protect functional aspects.

Trademarks protect distinctive signs, symbols, words, or phrases that identify and distinguish goods or services of one party from those of others. Trademark rights can last indefinitely if the mark continues to be used in commerce and proper maintenance requirements are met. Registration provides nationwide protection and legal presumptions that strengthen the owner's rights in litigation. The strength of a mark depends on its distinctiveness, with fanciful and arbitrary marks receiving the strongest protection.

Copyright protection extends to original works of authorship fixed in a tangible medium of expression. This includes literary works, musical compositions, dramatic works, photographs, movies, software code, and architectural designs. Copyright arises automatically upon creation without registration, though registration provides important benefits including the ability to sue for statutory damages and attorney's fees. Fair use allows limited use of copyrighted material without permission for purposes such as criticism, commentary, news reporting, teaching, and research.

Trade secrets consist of confidential business information that provides a competitive advantage. Unlike patents, trade secrets require no registration and can last indefinitely as long as secrecy is maintained. Companies must take reasonable measures to protect trade secret information, including confidentiality agreements, restricted access, and employee training. The Defend Trade Secrets Act provides federal civil remedies for trade secret misappropriation.

Licensing allows intellectual property owners to grant others permission to use their protected works in exchange for royalties or other compensation. License agreements specify the scope of permitted use, geographic limitations, duration, and payment terms. Exclusive licenses grant rights to a single licensee, while non-exclusive licenses can be granted to multiple parties. Sublicensing rights must be explicitly granted in the license agreement.

Enforcement of intellectual property rights requires vigilance by owners. Infringement actions can be pursued in federal court for patents, trademarks, and copyrights. Remedies include injunctive relief, monetary damages, and in some cases, attorney's fees and enhanced damages for willful infringement. International protection requires separate filings in each country, though treaties like the Paris Convention and TRIPS provide streamlined procedures and minimum standards.

Digital rights management and technological protection measures have become important tools for copyright enforcement in the digital age. The Digital Millennium Copyright Act prohibits circumvention of technological measures controlling access to copyrighted works. Online service providers may qualify for safe harbor protection from liability for user-uploaded infringing content if they comply with notice and takedown procedures.`
  },
  {
    filename: "corporate_governance.txt",
    content: `Corporate Governance Structures and Best Practices

Corporate governance refers to the system of rules, practices, and processes by which a company is directed and controlled. It essentially involves balancing the interests of a company's many stakeholders, such as shareholders, management, customers, suppliers, financiers, government, and the community. Good corporate governance ensures accountability, fairness, and transparency in a company's relationship with its stakeholders.

The board of directors plays a central role in corporate governance. Directors are elected by shareholders to oversee management and make major strategic decisions. The board appoints executive officers, sets compensation policies, approves significant transactions, and monitors company performance. Directors owe fiduciary duties of care and loyalty to the corporation and its shareholders. The duty of care requires directors to make informed decisions after reasonable deliberation. The duty of loyalty prohibits self-dealing and requires directors to act in the corporation's best interests.

Shareholders exercise governance rights through voting on matters such as director elections, executive compensation plans, and fundamental corporate changes like mergers or amendments to the charter. Proxy voting allows shareholders to participate in meetings without being physically present. Activist shareholders increasingly engage with companies to influence governance practices and strategic direction. Proxy contests enable shareholders to nominate alternative director candidates.

Executive compensation has become a significant governance concern. Compensation committees, composed of independent directors, design pay packages intended to align management incentives with shareholder interests. Components typically include base salary, annual bonuses tied to performance metrics, and long-term incentive awards such as stock options or restricted stock units. Say-on-pay votes give shareholders an advisory voice on executive compensation, though results are non-binding.

Audit committees oversee financial reporting and internal controls. They engage and supervise the independent auditor, review financial statements, and monitor compliance with legal and regulatory requirements. The committee serves as a point of contact for whistleblowers and handles concerns about accounting or auditing matters. Members must be financially literate, and at least one member should qualify as a financial expert.

Risk management has become increasingly important in corporate governance. Boards must understand and oversee the significant risks facing the company, including operational, financial, strategic, and reputational risks. Many companies establish risk committees or assign risk oversight responsibilities to specific board committees. Enterprise risk management frameworks help identify, assess, and mitigate risks systematically.

Corporate social responsibility and environmental sustainability have emerged as governance priorities. Stakeholders expect companies to consider environmental and social impacts of their operations. Many companies now issue sustainability reports and integrate environmental, social, and governance factors into strategic planning and risk assessment. Institutional investors increasingly consider ESG factors in investment decisions.

Regulatory requirements shape corporate governance practices. Securities laws mandate disclosure of material information to investors. Stock exchange listing standards impose governance requirements on listed companies. The Sarbanes-Oxley Act strengthened requirements for financial reporting, internal controls, and auditor independence following corporate scandals. The Dodd-Frank Act added provisions affecting executive compensation and shareholder rights.

International governance standards continue to evolve as global capital markets become more integrated. Institutional investors apply governance principles across borders, encouraging convergence of practices. Corporate governance codes provide voluntary guidelines that supplement legal requirements and promote best practices in board composition, transparency, and shareholder engagement.`
  },
  {
    filename: "employment_discrimination.txt",
    content: `Employment Discrimination Law and Workplace Protections

Employment discrimination occurs when an employer treats an employee or job applicant unfavorably because of characteristics protected by law. Federal and state laws prohibit discrimination based on race, color, national origin, sex, religion, age, disability, and genetic information. Understanding these protections is crucial for both employers seeking compliance and employees asserting their rights.

Title VII of the Civil Rights Act of 1964 prohibits discrimination based on race, color, religion, sex, and national origin. It applies to employers with fifteen or more employees, including federal, state, and local governments. The statute covers all aspects of employment including hiring, firing, promotions, compensation, and terms and conditions of employment. The Equal Employment Opportunity Commission enforces Title VII and processes charges of discrimination before plaintiffs may file suit.

Disparate treatment occurs when an employer intentionally treats an employee differently because of a protected characteristic. Proving disparate treatment requires showing that the employer acted with discriminatory intent. Direct evidence of discrimination is rare, so courts have developed frameworks for proving discrimination through circumstantial evidence. The McDonnell Douglas burden-shifting framework allows plaintiffs to establish a prima facie case, after which the employer must articulate a legitimate non-discriminatory reason for the action.

Disparate impact discrimination occurs when a facially neutral policy disproportionately affects a protected group without business justification. Unlike disparate treatment, intent is not required. Plaintiffs must demonstrate the adverse impact through statistical evidence, after which the burden shifts to the employer to prove the policy is job-related and consistent with business necessity. Even if justified, the plaintiff may still prevail by showing a less discriminatory alternative exists.

Sexual harassment is a form of sex discrimination prohibited by Title VII. Quid pro quo harassment occurs when employment decisions are conditioned on sexual favors. Hostile work environment harassment occurs when unwelcome conduct based on sex is severe or pervasive enough to create an abusive working environment. Employers can be liable for harassment by supervisors, coworkers, or even third parties. Prompt remedial action and anti-harassment policies may provide affirmative defenses.

The Americans with Disabilities Act prohibits discrimination against qualified individuals with disabilities. Employers must provide reasonable accommodations that enable disabled employees to perform essential job functions, unless doing so would cause undue hardship. The interactive process requires employers and employees to work together to identify effective accommodations. Disability determinations focus on whether impairments substantially limit major life activities.

The Age Discrimination in Employment Act protects workers forty years of age and older from discrimination based on age. Unlike Title VII, ADEA plaintiffs must prove that age was the but-for cause of the adverse employment action, a more demanding standard than showing age was a motivating factor. The ADEA covers employers with twenty or more employees.

Retaliation claims arise when employers take adverse action against employees who oppose discrimination or participate in discrimination proceedings. Anti-retaliation provisions are broad and protect employees who file charges, testify, or otherwise assist in investigations or proceedings. The causal connection between protected activity and adverse action can be established through temporal proximity and other circumstantial evidence. Retaliation claims have become increasingly common and can succeed even when underlying discrimination claims fail.`
  },
  {
    filename: "constitutional_rights.txt",
    content: `Constitutional Rights and Civil Liberties Framework

The United States Constitution establishes the fundamental framework of government and protects individual rights against government intrusion. The Bill of Rights, comprising the first ten amendments, guarantees essential freedoms including speech, religion, and due process. Understanding constitutional protections is essential for citizens and legal practitioners alike.

The First Amendment protects freedom of speech, press, religion, assembly, and petition. Speech protection extends beyond verbal communication to symbolic expression and some forms of conduct. However, certain categories of speech receive limited or no protection, including obscenity, defamation, incitement to imminent lawless action, and true threats. Content-based restrictions on speech receive strict scrutiny, while content-neutral time, place, and manner restrictions receive intermediate scrutiny.

The Establishment Clause prohibits the government from establishing religion or favoring one religion over another. The Free Exercise Clause protects the right to practice religion free from government interference. Courts balance these provisions in cases involving religious displays on public property, prayer in schools, and religious exemptions from generally applicable laws. The Lemon test and endorsement test have guided Establishment Clause analysis, though recent decisions have emphasized historical practices.

The Fourth Amendment protects against unreasonable searches and seizures. Generally, police must obtain a warrant based on probable cause before conducting a search. Numerous exceptions allow warrantless searches in specific circumstances, including consent, plain view, exigent circumstances, and searches incident to arrest. The exclusionary rule prohibits use of evidence obtained through unconstitutional searches. The good faith exception allows evidence when officers reasonably relied on apparently valid warrants.

The Fifth Amendment provides multiple protections including the right against self-incrimination, protection from double jeopardy, and guarantee of due process. The Miranda warning requirement ensures suspects understand their right to remain silent and have an attorney present during custodial interrogation. The Takings Clause requires just compensation when government takes private property for public use. Grand jury indictment is required for federal felony prosecutions.

The Sixth Amendment guarantees rights in criminal prosecutions including speedy and public trial, impartial jury, confrontation of witnesses, compulsory process for obtaining witnesses, and assistance of counsel. The right to counsel attaches at all critical stages of prosecution and includes effective assistance, meaning counsel must perform competently. Ineffective assistance claims require showing deficient performance that prejudiced the defense.

The Fourteenth Amendment extends constitutional protections against state governments through the incorporation doctrine. The Equal Protection Clause requires states to treat similarly situated persons equally under the law. Different levels of scrutiny apply depending on the classification involved, with suspect classifications like race receiving strict scrutiny. Quasi-suspect classifications like gender receive intermediate scrutiny.

Due process encompasses both procedural and substantive protections. Procedural due process requires fair procedures before government can deprive a person of life, liberty, or property. Substantive due process protects fundamental rights from government interference regardless of the procedures used. Courts have recognized privacy, marriage, and family relationships as fundamental rights protected by substantive due process. The rational basis test applies to classifications not involving fundamental rights or suspect classes.

The Second Amendment protects the right to keep and bear arms, though the scope of this protection remains actively litigated. Recent decisions have recognized an individual right to possess firearms for self-defense while permitting certain regulations. Courts continue to define the boundaries of permissible restrictions on firearm possession and carrying.`
  },
  {
    filename: "environmental_regulations.txt",
    content: `Environmental Law and Regulatory Compliance

Environmental law encompasses the regulations, statutes, and common law mechanisms that address the effects of human activity on the natural environment. The regulatory framework seeks to balance economic development with environmental protection, ensuring sustainable use of natural resources while preventing pollution and ecological damage.

The National Environmental Policy Act requires federal agencies to assess environmental impacts before undertaking major actions significantly affecting the environment. Environmental impact statements must describe the proposed action, alternatives, and environmental consequences. NEPA does not mandate particular outcomes but ensures informed decision-making by requiring agencies to consider environmental factors. Environmental assessments provide preliminary analysis to determine whether full impact statements are needed.

The Clean Air Act establishes a comprehensive regulatory scheme to protect air quality. The EPA sets National Ambient Air Quality Standards for criteria pollutants including ozone, particulate matter, carbon monoxide, sulfur dioxide, nitrogen dioxide, and lead. States develop implementation plans to achieve and maintain these standards within their boundaries. Non-attainment areas face additional requirements until they achieve compliance.

New Source Performance Standards apply to new and modified stationary sources of pollution. The permit program requires sources to obtain permits specifying emission limitations and compliance requirements. Hazardous air pollutants are regulated under separate provisions requiring maximum achievable control technology for major sources. The Prevention of Significant Deterioration program protects air quality in areas that already meet standards.

The Clean Water Act aims to restore and maintain the chemical, physical, and biological integrity of the nation's waters. The National Pollutant Discharge Elimination System requires permits for point source discharges of pollutants into waters of the United States. Permits establish effluent limitations based on available technology and water quality standards. Stormwater discharges require permits for construction activities and certain industrial operations.

Wetlands receive protection under Section 404, which requires permits for discharge of dredged or fill material. The scope of federal jurisdiction over wetlands has been subject to ongoing litigation and regulatory changes. Adjacent wetlands with significant nexus to navigable waters generally fall within federal jurisdiction. Mitigation may be required to offset permitted wetland losses.

The Resource Conservation and Recovery Act governs hazardous waste management from generation through disposal. Generators must properly identify, handle, and document hazardous wastes. Transporters must comply with manifest requirements and disposal facilities must meet strict permit conditions. Corrective action requirements address contamination at operating facilities. Land disposal restrictions limit disposal of untreated hazardous wastes.

The Comprehensive Environmental Response Compensation and Liability Act, commonly known as Superfund, addresses cleanup of contaminated sites. Liability extends to current owners and operators, past owners and operators during disposal, generators who arranged for disposal, and transporters who selected disposal sites. Strict joint and several liability means any responsible party can be held liable for entire cleanup costs. Innocent landowner and bona fide prospective purchaser defenses protect certain parties from liability.

Environmental enforcement occurs through both civil and criminal mechanisms. The EPA and state agencies conduct inspections and issue notices of violation. Civil penalties can reach substantial amounts per day of violation. Criminal prosecution addresses knowing violations and false statements, with potential imprisonment for responsible corporate officers.`
  },
  {
    filename: "securities_regulation.txt",
    content: `Securities Regulation and Capital Markets Law

Securities regulation governs the issuance, trading, and disclosure requirements for stocks, bonds, and other investment instruments. The federal securities laws aim to protect investors by requiring disclosure of material information and prohibiting fraud and manipulation in the securities markets.

The Securities Act of 1933 requires registration of securities offerings with the Securities and Exchange Commission unless an exemption applies. Registration statements must contain detailed information about the issuer, its business, financial condition, and the securities being offered. The prospectus provides this information to potential investors before purchase. The SEC reviews registration statements and may issue comment letters requiring additional disclosure.

Material misstatements or omissions in the registration statement can result in liability under Section 11. Issuers face strict liability while underwriters, directors, and experts may assert due diligence defenses. The reasonable investigation defense requires demonstrating reasonable grounds to believe statements were true and not misleading. Section 12 provides remedies for violations of registration requirements and misstatements in prospectuses.

Regulation D provides exemptions from registration for private placements. Rule 506(b) permits sales to unlimited accredited investors and up to 35 sophisticated non-accredited investors without general solicitation. Rule 506(c) allows general solicitation if all purchasers are verified accredited investors. These exemptions significantly reduce compliance costs for private capital raising. Regulation A provides a simplified registration process for smaller offerings.

The Securities Exchange Act of 1934 governs secondary market trading and requires ongoing disclosure by public companies. Annual reports on Form 10-K, quarterly reports on Form 10-Q, and current reports on Form 8-K provide investors with updated information. Proxy statements disclose information relevant to shareholder voting decisions. Beneficial ownership reports track significant shareholders.

Section 10(b) and Rule 10b-5 prohibit fraud in connection with the purchase or sale of securities. Private plaintiffs must prove material misrepresentation or omission, scienter, reliance, economic loss, and loss causation. The fraud-on-the-market theory allows plaintiffs to establish reliance through the efficient market hypothesis in class actions. The Private Securities Litigation Reform Act imposed heightened pleading requirements and a discovery stay.

Insider trading violates federal securities laws when persons trade based on material nonpublic information in breach of a duty. The classical theory applies to corporate insiders who breach fiduciary duties to shareholders. The misappropriation theory applies to outsiders who breach duties to the source of information. Tipper-tippee liability extends to those who receive tips from insiders.

The Sarbanes-Oxley Act enhanced corporate governance and financial disclosure requirements following the Enron and WorldCom scandals. Chief executives and financial officers must certify the accuracy of financial reports. Internal control requirements mandate assessment and auditor attestation of controls over financial reporting. The Public Company Accounting Oversight Board regulates auditors of public companies. Enhanced penalties apply to securities fraud.

Market manipulation encompasses various schemes to artificially affect securities prices. Pump and dump schemes involve promoting securities to inflate prices before selling. Spoofing places orders intended to be cancelled to create false impressions of demand. Securities regulators actively investigate and prosecute market manipulation through civil enforcement actions and criminal referrals.`
  },
  {
    filename: "bankruptcy_proceedings.txt",
    content: `Bankruptcy Law and Debt Relief Procedures

Bankruptcy law provides a legal framework for individuals and businesses overwhelmed by debt to obtain relief through restructuring or liquidation. The Bankruptcy Code establishes different chapters governing various types of cases, each designed to address particular circumstances and objectives of debtors and creditors.

Chapter 7 bankruptcy involves liquidation of the debtor's non-exempt assets to pay creditors. A trustee is appointed to collect and sell assets, with proceeds distributed according to statutory priorities. Individual debtors receive a discharge relieving them of personal liability for most debts, providing a fresh start. Certain debts such as taxes, student loans, and domestic support obligations are generally nondischargeable.

The means test determines whether individual debtors with primarily consumer debts qualify for Chapter 7 relief. Debtors whose income exceeds the state median must calculate disposable income under prescribed formulas. Those with sufficient disposable income may be required to file under Chapter 13 instead. The test prevents abuse of Chapter 7 by debtors who can afford to repay creditors.

Chapter 13 bankruptcy allows individual debtors with regular income to propose a repayment plan. Plans typically run three to five years and must pay unsecured creditors at least as much as they would receive in Chapter 7 liquidation. Debtors can cure mortgage defaults and restructure other secured debts while retaining property. The debtor remains in possession of assets and makes payments to a standing trustee for distribution.

Chapter 11 bankruptcy primarily serves businesses seeking to reorganize while continuing operations. The debtor typically remains in possession and manages the business, though a trustee may be appointed for cause. The process involves negotiating a plan of reorganization with creditors that addresses treatment of claims and equity interests. Creditors vote on the plan, and the court confirms plans meeting statutory requirements.

The automatic stay takes effect immediately upon bankruptcy filing, halting most collection actions against the debtor and property of the estate. Creditors must seek relief from the stay to pursue collection remedies. The stay provides breathing room for debtors to assess their situation and develop reorganization strategies. Violations of the stay may result in damages and sanctions.

Priority claims receive payment before general unsecured creditors. Administrative expenses incurred during the bankruptcy case receive first priority. Certain prepetition claims including wages, taxes, and domestic support obligations also receive priority treatment. Secured creditors receive payment to the extent of their collateral value.

Secured creditors hold claims backed by liens on specific property. Their treatment depends on whether they are over-secured or under-secured. Adequate protection provisions ensure secured creditors do not suffer diminution in the value of their collateral during the case. Strip-down provisions allow modification of some secured claims in Chapter 13.

Avoidance powers allow trustees to recover certain prepetition transfers for the benefit of the estate. Preferential transfers to creditors within ninety days before filing can be avoided if they enabled the creditor to receive more than it would in Chapter 7 liquidation. Fraudulent transfers intended to hinder creditors can be avoided if made within two years of filing. Defenses exist for ordinary course payments and contemporaneous exchanges.`
  },
  {
    filename: "criminal_procedure.txt",
    content: `Criminal Procedure and Due Process Rights

Criminal procedure encompasses the rules and constitutional protections governing the investigation, prosecution, and adjudication of criminal cases. These procedural safeguards ensure fair treatment of accused persons while enabling effective law enforcement and protection of public safety.

The Fourth Amendment's protection against unreasonable searches and seizures fundamentally shapes police investigative practices. Probable cause, defined as a reasonable belief that evidence of crime will be found, generally must support warrant applications. Magistrates must make independent determinations of probable cause based on facts presented in affidavits. Warrant requirements include particularity in describing the place to be searched and items to be seized.

Warrantless searches are permitted in recognized exception categories. Consent searches require voluntary agreement, free from coercion. Searches incident to lawful arrest allow officers to search the person and immediate area. Automobile searches based on probable cause reflect the reduced expectation of privacy in vehicles. Exigent circumstances permit warrantless entry when evidence may be destroyed or officers face danger.

Terry stops allow brief investigatory detention based on reasonable articulable suspicion of criminal activity. Officers may conduct protective frisks for weapons if they reasonably believe the person is armed and dangerous. The scope of Terry stops is limited to investigation of the suspected criminal activity. Traffic stops constitute seizures requiring at least reasonable suspicion.

Miranda warnings must precede custodial interrogation to protect the Fifth Amendment right against self-incrimination. Custody exists when a reasonable person would not feel free to leave. Interrogation includes express questioning and its functional equivalent. Statements obtained in violation of Miranda are generally inadmissible at trial. Defendants may waive Miranda rights if the waiver is knowing, intelligent, and voluntary.

The Sixth Amendment right to counsel attaches once adversarial judicial proceedings have commenced. This includes initial appearance, arraignment, preliminary hearing, and trial. Waiver of counsel must be knowing, intelligent, and voluntary, with courts ensuring defendants understand the risks of self-representation. Ineffective assistance of counsel claims require showing deficient performance and resulting prejudice.

Bail and pretrial detention procedures balance liberty interests against risks of flight and danger to the community. The Bail Reform Act authorizes detention without bail if the government proves by clear and convincing evidence that no conditions can reasonably assure appearance and community safety. Excessive bail is prohibited by the Eighth Amendment.

Grand jury proceedings determine whether sufficient evidence exists to charge felonies. Grand juries operate in secret with limited procedural protections for witnesses and targets. Prosecutors control the presentation of evidence and grand juries rarely refuse to indict when prosecutors seek charges. Grand jury subpoenas compel testimony and document production.

Plea bargaining resolves the vast majority of criminal cases. Prosecutors may recommend sentences, dismiss charges, or agree to factual stipulations in exchange for guilty pleas. Courts must ensure pleas are knowing and voluntary with factual bases supporting the charges. Defendants retain certain appeal rights even after pleading guilty. Breach of plea agreements may allow withdrawal or specific performance.

Sentencing follows conviction and considers various factors including offense severity, criminal history, and mitigating circumstances. Sentencing guidelines provide frameworks for determining appropriate punishments. Judges retain discretion to depart from guidelines in appropriate cases. Victims may present impact statements describing harm suffered from the crime.`
  },
  {
    filename: "real_property_law.txt",
    content: `Real Property Law and Land Use Principles

Real property law governs the ownership, use, and transfer of land and improvements. This body of law encompasses estates and future interests, concurrent ownership, landlord-tenant relations, land transactions, and public and private restrictions on land use.

Fee simple absolute represents the most complete ownership interest in land. The owner holds present possession plus all future interests with no limitations on transferability or duration. This estate can be conveyed by deed during life or by will upon death, passing through intestate succession if no will exists. Defeasible fees impose conditions that may terminate ownership upon occurrence of specified events.

Life estates grant ownership for the duration of someone's life. The life tenant holds possessory rights but cannot commit waste that damages the property beyond normal wear. Upon the measuring life's death, the property passes to remainder holders or reverts to the grantor. Life tenants have duties to maintain the property and pay taxes and mortgage interest.

Concurrent ownership allows multiple parties to hold interests in the same property simultaneously. Joint tenancy includes the right of survivorship, meaning a deceased owner's share passes automatically to surviving joint tenants. Tenancy in common creates separate undivided interests that can be conveyed independently and pass through estate. Tenancy by the entirety provides special protection for married couples.

Landlord-tenant law defines the relationship between property owners and occupants. Leases create possessory interests for fixed terms or periodic tenancies. Landlords must deliver possession and maintain habitable conditions. Tenants must pay rent and avoid waste while respecting lease restrictions. The implied warranty of habitability requires residential landlords to maintain basic living conditions.

Real estate transactions follow established procedures to ensure valid transfers. Purchase agreements specify price, closing conditions, and risk allocation. Title searches examine public records to identify ownership history and encumbrances. Title insurance protects buyers against defects not discovered in the search. Escrow agents hold funds and documents pending closing.

Recording statutes establish priority among competing claims to property. Race statutes award priority to the first party to record. Notice statutes protect subsequent purchasers who take without notice of prior interests. Race-notice statutes require both first recording and lack of notice. Actual, constructive, and inquiry notice affect priority determinations.

Easements grant rights to use another's land for specific purposes. Express easements are created by written agreement. Implied easements arise from prior use or necessity. Prescriptive easements develop through continuous adverse use for the statutory period. Easements may be appurtenant, benefiting adjacent land, or in gross, benefiting individuals.

Zoning regulations divide municipalities into districts with different permitted uses. Residential, commercial, and industrial zones each allow specific activities. Variances provide relief from strict application of regulations where compliance creates unnecessary hardship. Special permits authorize conditional uses that require individual review. Nonconforming uses may continue despite zoning changes.

Restrictive covenants impose private limitations on land use. These equitable servitudes run with the land if they touch and concern the property, intended to bind successors, and subsequent owners have notice. Homeowners associations enforce covenants in planned communities through assessment powers and architectural controls. Changed conditions may terminate covenants when the original purpose is defeated.`
  }
];

async function generateSamples(): Promise<void> {
  console.log("Generating sample text files...\n");

  await mkdir(SAMPLES_DIR, { recursive: true });

  for (const sample of sampleTexts) {
    const filepath = join(SAMPLES_DIR, sample.filename);
    await writeFile(filepath, sample.content);
    const wordCount = sample.content.split(/\s+/).length;
    console.log(`Created: ${sample.filename} (${wordCount} words, ${sample.content.length} bytes)`);
  }

  console.log(`\nGenerated ${sampleTexts.length} sample files in ${SAMPLES_DIR}/`);
}

generateSamples().catch(console.error);
